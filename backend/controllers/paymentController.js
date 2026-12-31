const crypto = require('crypto');
const https = require('https');

const callRazorpayApi = ({ path, payload }) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return Promise.reject(new Error('Razorpay credentials are not configured on the server'));
  }

  const bodyStr = JSON.stringify(payload);
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'api.razorpay.com',
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(bodyStr),
          Authorization: `Basic ${auth}`,
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body || '{}');
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsed);
            } else {
              reject(new Error(parsed?.error?.description || 'Razorpay API error'));
            }
          } catch {
            reject(new Error('Invalid response from Razorpay API'));
          }
        });
      }
    );

    req.on('error', (err) => reject(err));
    req.setTimeout(8000, () => {
      req.destroy(new Error('Razorpay API request timed out'));
    });
    req.write(bodyStr);
    req.end();
  });
};

const callRazorpayCreateOrder = ({ amountPaise, currency, receipt, notes }) => {
  return callRazorpayApi({
    path: '/v1/orders',
    payload: {
      amount: amountPaise,
      currency: currency || 'INR',
      receipt,
      notes,
    },
  });
};

const safeCompareHex = (expectedHex, receivedHex) => {
  if (!expectedHex || !receivedHex || typeof receivedHex !== 'string') {
    return false;
  }
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const receivedBuf = Buffer.from(receivedHex, 'utf8');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
};

const canAccessOrder = (order, req) => {
  if (req.user) {
    return String(order.userId) === String(req.user.id) || req.user.role === 'admin';
  }
  const guestToken = req.body?.guestAccessToken || req.headers['x-guest-token'];
  return Boolean(order.isGuest && guestToken && safeCompareHex(order.guestAccessToken, String(guestToken)));
};

exports.createRazorpayOrder = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!canAccessOrder(order, req)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    const amountPaise = Math.round(Number(order.total) * 100);
    if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid order total for payment' });
    }

    const rzpOrder = await callRazorpayCreateOrder({
      amountPaise,
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
      },
    });

    order.razorpayOrderId = rzpOrder.id;
    await order.save();

    res.status(200).json({
      success: true,
      data: {
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: String(order._id),
        orderNumber: order.orderNumber,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyRazorpayPayment = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { razorpay_payment_id, razorpay_signature, orderId } = req.body;

    if (!orderId || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'orderId, razorpay_payment_id, and razorpay_signature are required',
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ success: false, message: 'RAZORPAY_KEY_SECRET is not configured' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!canAccessOrder(order, req)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }

    if (!order.razorpayOrderId) {
      return res.status(400).json({ success: false, message: 'No Razorpay order initialized for this order' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${order.razorpayOrderId}|${razorpay_payment_id}`)
      .digest('hex');

    if (!safeCompareHex(expectedSignature, razorpay_signature)) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    order.paymentStatus = 'paid';
    order.razorpayPaymentId = razorpay_payment_id;
    if (order.status === 'pending') {
      order.status = 'confirmed';
    }
    order.paymentDetails = {
      ...(order.paymentDetails || {}),
      transactionId: razorpay_payment_id,
      verifiedAt: new Date(),
      verifiedBy: 'Razorpay Signature',
    };
    order.history.push({
      status: order.status,
      timestamp: new Date(),
      message: `Payment verified via Razorpay (${razorpay_payment_id})`,
      updatedBy: 'System',
    });

    await order.save();

    res.status(200).json({
      success: true,
      data: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        paymentStatus: order.paymentStatus,
        total: order.total,
      },
      message: 'Payment verified successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.razorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];
    const eventId = req.headers['x-razorpay-event-id'];

    if (!webhookSecret) {
      return res.status(500).json({ success: false, message: 'Webhook secret not configured' });
    }

    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body || {}));
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!safeCompareHex(expectedSignature, signature)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const payload = JSON.parse(rawBody.toString('utf8'));
    const event = payload.event;
    const paymentEntity = payload?.payload?.payment?.entity;
    const orderEntity = payload?.payload?.order?.entity;
    const rzpOrderId = paymentEntity?.order_id || orderEntity?.id;
    const rzpPaymentId = paymentEntity?.id;

    if (!rzpOrderId) {
      return res.status(200).json({ received: true });
    }

    const Order = req.dbModels.Order;
    const order = await Order.findOne({ razorpayOrderId: rzpOrderId });
    if (!order) {
      return res.status(200).json({ received: true });
    }

    if (eventId && Array.isArray(order.processedWebhookEvents) && order.processedWebhookEvents.includes(eventId)) {
      return res.status(200).json({ received: true, duplicate: true });
    }

    if (event === 'payment.captured' || event === 'order.paid') {
      order.paymentStatus = 'paid';
      if (rzpPaymentId) order.razorpayPaymentId = rzpPaymentId;
      if (order.status === 'pending') {
        order.status = 'confirmed';
      }
      order.paymentDetails = {
        ...(order.paymentDetails || {}),
        transactionId: rzpPaymentId || order.paymentDetails?.transactionId,
        verifiedAt: new Date(),
        verifiedBy: `Razorpay Webhook (${event})`,
      };
      order.history.push({
        status: order.status,
        timestamp: new Date(),
        message: `Payment confirmed via webhook (${event})`,
        updatedBy: 'Razorpay Webhook',
      });
    } else if (event === 'payment.failed') {
      if (order.paymentStatus !== 'paid') {
        order.paymentStatus = 'failed';
        order.history.push({
          status: order.status,
          timestamp: new Date(),
          message: `Payment failed (${paymentEntity?.error_description || 'Gateway declined'})`,
          updatedBy: 'Razorpay Webhook',
        });
      }
    }

    if (eventId) {
      order.processedWebhookEvents = [...(order.processedWebhookEvents || []), String(eventId)];
    }

    await order.save();
    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Razorpay webhook error:', error.message);
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
};

exports.refundRazorpayOrder = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.paymentStatus === 'refunded' || order.status === 'refunded') {
      return res.status(400).json({ success: false, message: 'Order has already been refunded' });
    }

    let razorpayRefundId = null;
    const refundAmount = Number(order.total || 0);

    if (order.razorpayPaymentId && order.paymentStatus === 'paid') {
      const rzpRefund = await callRazorpayApi({
        path: `/v1/payments/${order.razorpayPaymentId}/refund`,
        payload: {
          amount: Math.round(refundAmount * 100),
          notes: {
            orderId: String(order._id),
            orderNumber: order.orderNumber,
          },
        },
      });
      razorpayRefundId = rzpRefund.id;
    }

    order.paymentStatus = 'refunded';
    order.status = 'refunded';
    order.returnDetails = {
      ...(order.returnDetails || {}),
      receivedConfirmedAt: order.returnDetails?.receivedConfirmedAt || new Date(),
      refundedAt: new Date(),
      razorpayRefundId: razorpayRefundId || undefined,
      refundAmount,
    };
    order.history.push({
      status: 'refunded',
      timestamp: new Date(),
      message: razorpayRefundId
        ? `Refunded ₹${refundAmount} to original payment method via Razorpay (${razorpayRefundId})`
        : `Order marked refunded (₹${refundAmount} manual/COD payout)`,
      updatedBy: req.user?.email || 'Admin',
    });

    await order.save();

    res.status(200).json({
      success: true,
      data: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        paymentStatus: order.paymentStatus,
        status: order.status,
        razorpayRefundId,
        refundAmount,
      },
      message: razorpayRefundId
        ? `Refund ₹${refundAmount} issued to customer's original payment method!`
        : `Order marked refunded (manual/COD payout).`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
