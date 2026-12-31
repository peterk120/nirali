const mongoose = require('mongoose');
const { logActivity } = require('../utils/logger');
const { uploadToCloudinary } = require('../utils/cloudinary');

// Get all products (with optional filtering)
const getProducts = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const { brand, category, search, limit } = req.query;
    
    const pageNum = parseInt(req.query.page, 10) || 1;
    const limitNum = parseInt(req.query.limit, 10) || 20;
    const skipNum = (pageNum - 1) * limitNum;

    // Build query
    let queryObj = {};
    if (category) {
      const singular = category.toLowerCase().replace(/s$/, '');
      queryObj.category = { $regex: new RegExp(`^${singular}s?$`, 'i') };
    }
    if (brand) queryObj.brand = brand;
    
    if (search && String(search).trim()) {
      const raw = String(search).trim();
      const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const stem = escaped.length > 3 && escaped.toLowerCase().endsWith('s')
        ? escaped.slice(0, -1)
        : escaped;
      const searchRegex = new RegExp(stem, 'i');
      queryObj.$or = [
        { name: searchRegex },
        { category: searchRegex },
        { material: searchRegex },
        { style: searchRegex },
        { tags: searchRegex },
        { description: searchRegex },
      ];
    }

    // Default fields for listing views to reduce payload size
    const selectFields = 'name price originalPrice image images slug category material brand stock status averageRating totalReviews attributes';

    const [products, totalCount] = await Promise.all([
      Product.find(queryObj)
        .select(selectFields)
        .sort({ createdAt: -1 })
        .skip(skipNum)
        .limit(limitNum),
      Product.countDocuments(queryObj)
    ]);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / limitNum),
        totalItems: totalCount,
        itemsPerPage: limitNum,
        hasNextPage: pageNum < Math.ceil(totalCount / limitNum),
        hasPrevPage: pageNum > 1
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get search suggestions
const getSuggestions = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const { q } = req.query;
    const raw = String(q || '').trim();
    if (raw.length < 3) return res.status(200).json({ success: true, data: [] });

    const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const stem = escaped.length > 3 && escaped.toLowerCase().endsWith('s')
      ? escaped.slice(0, -1)
      : escaped;
    const regex = new RegExp(stem, 'i');

    const [categories, names] = await Promise.all([
      Product.distinct('category', { category: regex }),
      Product.find({
        $or: [{ name: regex }, { category: regex }, { material: regex }, { style: regex }],
      })
        .limit(6)
        .select('name _id slug category'),
    ]);

    const suggestions = [
      ...categories.map((c) => ({ type: 'category', text: c })),
      ...names.map((n) => ({
        type: 'product',
        text: n.name,
        id: n.slug || n._id,
        category: n.category,
      })),
    ];

    res.status(200).json({
      success: true,
      data: suggestions.slice(0, 8),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get product by ID or slug
const getProductById = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { slug: id }] }
      : { slug: id };

    const product = await Product.findOne(query);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper: Parse product data from req.body (handles JSON string from FormData)
const parseProductData = (req) => {
  if (req.body.product) {
    try {
      return JSON.parse(req.body.product);
    } catch (e) {
      throw new Error('Invalid product data format');
    }
  }
  return req.body;
};

// Helper: Upload single or multiple images from req.file / req.files
async function uploadProductImages(req) {
  const files = [];
  if (req.file) files.push(req.file);
  if (req.files?.image) files.push(...req.files.image);
  if (req.files?.images) files.push(...req.files.images);

  if (files.length === 0) return [];

  const results = await Promise.all(
    files.map((f) =>
      uploadToCloudinary(f.buffer, f.originalname, f.mimetype, 'products')
    )
  );
  return results;
}

// Create product
const createProduct = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const productData = parseProductData(req);

    // Handle single or multiple image uploads
    const uploaded = await uploadProductImages(req);
    if (uploaded.length > 0) {
      productData.images = uploaded.map((u) => u.secure_url);
      productData.image = uploaded[0].secure_url;
      productData.cloudinary_public_id = uploaded[0].public_id;
    }

    const product = await Product.create(productData);
    
    // Log activity
    if (req.user && (req.user.role === 'admin' || req.user.role === 'sales')) {
      await logActivity(req.dbModels, req.user.id, 'add_product', `Added new product: ${product.name}`, product._id);
    }

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error('Create Product Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const productData = parseProductData(req);

    // Handle single or multiple image uploads
    const uploaded = await uploadProductImages(req);
    if (uploaded.length > 0) {
      productData.images = uploaded.map((u) => u.secure_url);
      productData.image = uploaded[0].secure_url;
      productData.cloudinary_public_id = uploaded[0].public_id;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, productData, {
      new: true,
      runValidators: true
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Log activity
    if (req.user && (req.user.role === 'admin' || req.user.role === 'sales')) {
      await logActivity(req.dbModels, req.user.id, 'update_product', `Updated product: ${product.name}`, product._id);
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Log activity
    if (req.user && (req.user.role === 'admin' || req.user.role === 'sales')) {
      await logActivity(req.dbModels, req.user.id, 'delete_product', `Deleted product: ${product.name}`, product._id);
    }

    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  getSuggestions,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
