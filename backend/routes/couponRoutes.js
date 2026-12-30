const express = require('express');
const {
  getCoupons,
  createCoupon,
  toggleCoupon,
  deleteCoupon,
  applyCoupon,
} = require('../controllers/couponController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Storefront coupon validation
router.post('/apply', applyCoupon);

// Admin coupon management
router.get('/', protect, authorize('admin', 'sales'), getCoupons);
router.post('/', protect, authorize('admin'), createCoupon);
router.patch('/:id/toggle', protect, authorize('admin'), toggleCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

module.exports = router;
