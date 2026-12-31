const express = require('express');
const { optionalProtect } = require('../middlewares/authMiddleware');
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
} = require('../controllers/paymentController');

const router = express.Router();

router.post('/razorpay/order', optionalProtect, createRazorpayOrder);
router.post('/razorpay/verify', optionalProtect, verifyRazorpayPayment);

module.exports = router;
