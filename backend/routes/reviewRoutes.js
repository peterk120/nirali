const express = require('express');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const Review = req.dbModels.Review;
    const { productId } = req.query;
    const filter = productId ? { productId: String(productId) } : {};
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(50);
    res.status(200).json({
      success: true,
      data: { data: reviews },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/my', protect, async (req, res) => {
  try {
    const Review = req.dbModels.Review;
    const reviews = await Review.find({ userId: String(req.user.id) }).select('productId');
    const productIds = Array.from(new Set(reviews.map((r) => String(r.productId))));
    res.status(200).json({
      success: true,
      data: { productIds },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const Review = req.dbModels.Review;
    const Product = req.dbModels.Product;
    const User = req.dbModels.User;
    const { productId, rating, title, comment, productType } = req.body;

    if (!productId || !rating || !comment?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'productId, rating, and comment are required',
      });
    }

    const numRating = Math.max(1, Math.min(5, Number(rating)));
    const user = await User.findById(req.user.id).select('name');

    const review = await Review.create({
      productId: String(productId),
      userId: String(req.user.id),
      userName: user?.name || 'Verified Buyer',
      rating: numRating,
      title: title?.trim() || '',
      comment: comment.trim(),
      productType: productType || 'jewellery',
    });

    const allForProduct = await Review.find({ productId: String(productId) });
    if (allForProduct.length > 0) {
      const avg =
        allForProduct.reduce((sum, r) => sum + Number(r.rating || 0), 0) / allForProduct.length;
      await Product.findByIdAndUpdate(productId, {
        averageRating: Number(avg.toFixed(1)),
        totalReviews: allForProduct.length,
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      data: review,
      message: 'Thank you for your review!',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
