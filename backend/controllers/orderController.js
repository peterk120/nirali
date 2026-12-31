const crypto = require('crypto');
const { logActivity } = require('../utils/logger');

const createOrder = async (req, res) => {
  const decrementedItems = [];
  try {
    const Order = req.dbModels.Order;
    const User = req.dbModels.User;
    const Product = req.dbModels.Product;
    const Coupon = req.dbModels.Coupon;
    const StoreSettings = req.dbModels.StoreSettings;

    const {
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      couponCode,
      notes,
      giftNote,
      giftWrap,
      courierPartner
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item',
        statusCode: 400
      });
    }

    const rollbackStock = async () => {
      for (const dec of decrementedItems) {
        try {
          await Product.findByIdAndUpdate(dec.productId, { $inc: { stock: dec.quantity } });
        } catch (rollbackErr) {
          console.error('Stock rollback failed:', rollbackErr.message);
        }
      }
    };

    const normalizedItems = [];
    let serverSubtotal = 0;

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!item.productId || !Number.isInteger(qty) || qty <= 0) {
        await rollbackStock();
        return res.status(400).json({
          success: false,
          message: 'Each item must have a valid productId and positive integer quantity',
          statusCode: 400
        });
      }

      const product = await Product.findById(item.productId);
      if (!product) {
        await rollbackStock();
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
          statusCode: 404
        });
      }

      const updatedProduct = await Product.findOneAndUpdate(
        { _id: product._id, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );

      if (!updatedProduct) {
        await rollbackStock();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
          statusCode: 400
        });
      }

      decrementedItems.push({ productId: product._id, quantity: qty });

      const unitPrice = Number(product.price);
      const rentalDays = Math.max(1, Number(item.rentalDays || 1));
      const totalPrice = unitPrice * qty * rentalDays;
      serverSubtotal += totalPrice;

      normalizedItems.push({
        productId: product._id,
        productName: product.name,
        productImage: (product.images && product.images[0]) || product.image || item.productImage || '',
        quantity: qty,
        unitPrice,
        totalPrice,
        rentalDays,
        variantId: item.variantId || null,
        size: item.size || 'Standard',
        color: item.color || null
      });
    }

    let serverDiscount = 0;
    let appliedCouponCode;

    if (couponCode && String(couponCode).trim()) {
      const normalizedCode = String(couponCode).trim().toUpperCase();
      const coupon = await Coupon.findOne({ code: normalizedCode, isActive: true });

      if (!coupon) {
        await rollbackStock();
        return res.status(400).json({
          success: false,
          message: 'Invalid or inactive coupon code',
          statusCode: 400
        });
      }

      if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        await rollbackStock();
        return res.status(400).json({
          success: false,
          message: 'This coupon has expired',
          statusCode: 400
        });
      }

      if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
        await rollbackStock();
        return res.status(400).json({
          success: false,
          message: 'Coupon usage limit reached',
          statusCode: 400
        });
      }

      if (serverSubtotal < (coupon.minOrderAmount || 0)) {
        await rollbackStock();
        return res.status(400).json({
          success: false,
          message: `Minimum order of ₹${coupon.minOrderAmount} required for this coupon`,
          statusCode: 400
        });
      }

      serverDiscount =
        coupon.discountType === 'percentage'
          ? Math.round((serverSubtotal * coupon.discountValue) / 100)
          : coupon.discountValue;

      if (coupon.maxDiscount > 0) {
        serverDiscount = Math.min(serverDiscount, coupon.maxDiscount);
      }
      serverDiscount = Math.min(serverDiscount, serverSubtotal);
      appliedCouponCode = coupon.code;

      await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });
    }

    const settings = StoreSettings ? await StoreSettings.findOne({ key: 'default' }) : null;
    const freeThreshold = settings?.shippingConfig?.freeShippingThreshold ?? 499;
    const defaultShippingCost = settings?.shippingConfig?.defaultShippingCost ?? 99;
    const selectedCourierObj =
      courierPartner && Array.isArray(settings?.courierPartners)
        ? settings.courierPartners.find((c) => c.name === courierPartner && c.isActive !== false)
        : null;

    let serverShippingCost = 0;
    if (selectedCourierObj) {
      serverShippingCost =
        selectedCourierObj.baseRate > 0
          ? Number(selectedCourierObj.baseRate)
          : serverSubtotal >= freeThreshold
          ? 0
          : defaultShippingCost;
    } else {
      serverShippingCost = serverSubtotal >= freeThreshold ? 0 : defaultShippingCost;
    }

    const serverTax = 0;
    const serverTotal = Math.max(0, serverSubtotal - serverDiscount + serverShippingCost + serverTax);

    const isGuest = !req.user?.id;
    if (isGuest && (!shippingAddress?.email || !shippingAddress?.phone)) {
      await rollbackStock();
      return res.status(400).json({
        success: false,
        message: 'Email and phone number are required for guest checkout',
        statusCode: 400
      });
    }

    const userId = isGuest ? 'guest' : req.user.id;
    const guestAccessToken = isGuest ? crypto.randomBytes(24).toString('hex') : undefined;

    // Generate unique order number
    const prefix = req.body.orderNumberPrefix || 'ORD';
    const timestamp = Date.now().toString().slice(-6);
    const random = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orderNumber = `${prefix}-${timestamp}-${random}`;

    const newOrder = await Order.create({
      userId,
      isGuest,
      guestEmail: isGuest ? shippingAddress.email : undefined,
      guestPhone: isGuest ? shippingAddress.phone : undefined,
      guestAccessToken,
      orderNumber,
      items: normalizedItems,
      subtotal: serverSubtotal,
      tax: serverTax,
      shippingCost: serverShippingCost,
      discount: serverDiscount,
      total: serverTotal,
      paymentMethod,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      couponCode: appliedCouponCode,
      notes,
      giftNote,
      giftWrap,
      courierPartner,
      status: 'pending',
      paymentStatus: 'pending',
      history: [{
        status: 'pending',
        timestamp: new Date(),
        message: 'Order received and is being processed',
        updatedBy: 'System'
      }]
    });

    // Clear the logged-in user's cart after successful order placement
    if (!isGuest) {
      try {
        await User.findByIdAndUpdate(userId, { $set: { cart: [] } });
      } catch (cartError) {
        console.warn(`⚠️ Failed to clear cart for user ${userId}:`, cartError.message);
      }
    }

    res.status(201).json({
      success: true,
      data: newOrder,
      message: 'Order created successfully',
      statusCode: 201
    });
  } catch (error) {
    console.error('❌ LOG: Create Order Error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
      statusCode: 500
    });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalItems = await Order.countDocuments({ userId });
    const totalPages = Math.ceil(totalItems / parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        data: orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems,
          itemsPerPage: parseInt(limit),
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      },
      statusCode: 200
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      statusCode: 500
    });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { 
      page = 1, 
      limit = 10, 
      status, 
      paymentStatus, 
      paymentMethod,
      search,
      startDate,
      endDate
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.firstName': { $regex: search, $options: 'i' } },
        { 'shippingAddress.lastName': { $regex: search, $options: 'i' } },
        { 'shippingAddress.phone': { $regex: search, $options: 'i' } },
        { razorpayPaymentId: { $regex: search, $options: 'i' } },
        { razorpayOrderId: { $regex: search, $options: 'i' } }
      ];
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        query.createdAt.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalItems = await Order.countDocuments(query);
    const totalPages = Math.ceil(totalItems / parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        data: orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems,
          itemsPerPage: parseInt(limit),
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      },
      statusCode: 200
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      statusCode: 500
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        statusCode: 404
      });
    }

    res.status(200).json({
      success: true,
      data: order,
      statusCode: 200
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      statusCode: 500
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { id } = req.params;
    const {
      status,
      message,
      updatedBy,
      courierPartner,
      trackingNumber,
      trackingUrl,
      estimatedDelivery,
    } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        statusCode: 404
      });
    }

    if (status) {
      order.status = status;
      order.history.push({
        status,
        timestamp: new Date(),
        message: message || `Status updated to ${status}`,
        updatedBy: updatedBy || 'Admin'
      });
    }

    if (courierPartner !== undefined) order.courierPartner = courierPartner;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;
    if (estimatedDelivery) order.estimatedDelivery = new Date(estimatedDelivery);

    if (status === 'shipped') {
      order.shippedAt = new Date();
    } else if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    // Log activity
    if (req.user && (req.user.role === 'admin' || req.user.role === 'sales')) {
      await logActivity(req.dbModels, req.user.id, 'update_order', `Updated order #${order.orderNumber} status to ${status}`, order._id);
    }

    res.status(200).json({
      success: true,
      data: order,
      message: 'Order status updated successfully',
      statusCode: 200
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      statusCode: 500
    });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { id } = req.params;
    const { transactionId, proofUrl, verifiedBy } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        statusCode: 404
      });
    }

    order.paymentStatus = 'paid';
    order.paymentDetails = {
      transactionId,
      proofUrl,
      verifiedAt: new Date(),
      verifiedBy: verifiedBy || 'Admin'
    };

    await order.save();

    res.status(200).json({
      success: true,
      data: order,
      message: 'Payment verified successfully',
      statusCode: 200
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      statusCode: 500
    });
  }
};

const bulkUpdateStatus = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { orderIds, status, message, updatedBy } = req.body;

    const updateData = { status };
    if (status === 'shipped') updateData.shippedAt = new Date();
    if (status === 'delivered') updateData.deliveredAt = new Date();

    const results = await Order.updateMany(
      { _id: { $in: orderIds } },
      { 
        $set: updateData,
        $push: { 
          history: { 
            status, 
            timestamp: new Date(), 
            message: message || `Bulk status update to ${status}`,
            updatedBy: updatedBy || 'Admin'
          } 
        } 
      }
    );

    res.status(200).json({
      success: true,
      data: results,
      message: `${results.modifiedCount} orders updated successfully`,
      statusCode: 200
    });

    // Log activity
    if (req.user && (req.user.role === 'admin' || req.user.role === 'sales')) {
      await logActivity(req.dbModels, req.user.id, 'update_order', `Bulk updated ${results.modifiedCount} orders to ${status}`);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      statusCode: 500
    });
  }
};

const trackOrderPublic = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const rawOrder = (req.query.orderNumber || '').toString().trim().replace(/^#/, '');
    const rawContact = (req.query.contact || '').toString().trim().toLowerCase();

    if (!rawOrder || !rawContact) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both Order Number and Email or Phone number',
      });
    }

    const order = await Order.findOne({
      orderNumber: { $regex: new RegExp(`^${rawOrder}$`, 'i') },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No order found with that Order Number',
      });
    }

    const phone = (order.shippingAddress?.phone || '').replace(/\D/g, '');
    const contactDigits = rawContact.replace(/\D/g, '');
    const email = (order.shippingAddress?.email || '').toLowerCase();

    const matchesEmail = email && email === rawContact;
    const matchesPhone = contactDigits.length >= 6 && phone.endsWith(contactDigits.slice(-10));

    if (!matchesEmail && !matchesPhone) {
      return res.status(403).json({
        success: false,
        message: 'Order number does not match the provided phone or email',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        courierPartner: order.courierPartner,
        trackingNumber: order.trackingNumber,
        trackingUrl: order.trackingUrl,
        estimatedDelivery: order.estimatedDelivery,
        shippedAt: order.shippedAt,
        deliveredAt: order.deliveredAt,
        createdAt: order.createdAt,
        total: order.total,
        items: order.items,
        history: order.history,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const requestReturn = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const { id } = req.params;
    const { reason, note } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (String(order.userId) !== String(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }

    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Return requests can only be submitted for delivered orders',
      });
    }

    order.status = 'returned';
    order.returnDetails = {
      ...(order.returnDetails || {}),
      reason: reason || 'Customer requested return',
      note: note || '',
      requestedAt: new Date(),
    };
    order.history.push({
      status: 'returned',
      timestamp: new Date(),
      message: `Return requested: ${reason || 'Customer requested return'}${note ? ` (${note})` : ''}`,
      updatedBy: 'Customer',
    });

    await order.save();

    res.status(200).json({
      success: true,
      data: order,
      message: 'Return request submitted. Our team will inspect and process your refund once received.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  verifyPayment,
  bulkUpdateStatus,
  trackOrderPublic,
  requestReturn
};
