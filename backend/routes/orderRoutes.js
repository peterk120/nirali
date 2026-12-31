const express = require('express');
const { 
  getAllOrders, 
  getOrderById, 
  updateOrderStatus, 
  bulkUpdateStatus,
  verifyPayment,
  createOrder,
  getMyOrders,
  trackOrderPublic
} = require('../controllers/orderController');
const { protect, optionalProtect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public order tracking (orderNumber + phone/email verification)
router.get('/track', trackOrderPublic);

// User & Guest routes
router.post('/', optionalProtect, createOrder);
router.get('/my-orders', protect, getMyOrders);

// Admin routes
router.get('/', protect, getAllOrders);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, updateOrderStatus);
router.patch('/:id/verify-payment', protect, verifyPayment);
router.post('/bulk-status', protect, bulkUpdateStatus);

module.exports = router;
