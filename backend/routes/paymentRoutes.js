const express = require('express');
const { protect, optionalProtect, authorize } = require('../middlewares/authMiddleware');
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
  refundRazorpayOrder,
} = require('../controllers/paymentController');

const router = express.Router();

router.post('/razorpay/order', optionalProtect, createRazorpayOrder);
router.post('/razorpay/verify', optionalProtect, verifyRazorpayPayment);
router.post('/razorpay/refund', protect, authorize('admin'), refundRazorpayOrder);

module.exports = router;
