const express = require('express');
const multer = require('multer');
const { 
  getProducts, 
  getSuggestions,
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct 
} = require('../controllers/productController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Public routes
router.get('/suggest', getSuggestions);
router.get('/', getProducts);
router.get('/:id', getProductById);

const productUpload = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 10 },
]);

// Protected routes (Admin only)
router.post('/', protect, productUpload, createProduct);
router.put('/:id', protect, productUpload, updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;
