const express = require('express');
const {
  getPublicSettings,
  getAdminSettings,
  updateAdminSettings,
} = require('../controllers/settingsController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Storefront public endpoint (only active couriers, active gateways, public keys)
router.get('/public', getPublicSettings);

// Admin settings management
router.get('/', protect, authorize('admin', 'sales'), getAdminSettings);
router.put('/', protect, authorize('admin'), updateAdminSettings);

module.exports = router;
