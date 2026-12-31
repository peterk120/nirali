const { getCSVTemplate, getAllowedStoreTypes } = require('../utils/csv-templates');
const { FileParser } = require('../utils/csv-parser');
const { uploadToCloudinary } = require('../utils/cloudinary');
const JSZip = require('jszip');
const XLSX = require('xlsx');
const { logActivity } = require('../utils/logger');

// GET /api/admin/bulk-upload
const getBulkUploadTemplate = async (req, res) => {
  try {
    const { storeType, format } = req.query;

    if (!storeType) {
      return res.status(400).json({ success: false, message: 'Store type is required' });
    }

    if (!getAllowedStoreTypes().includes(storeType)) {
      return res.status(400).json({ success: false, message: `Invalid store type. Allowed: ${getAllowedStoreTypes().join(', ')}` });
    }

    const template = getCSVTemplate(storeType);
    const fileName = format === 'xlsx' 
      ? template.fileName.replace('.csv', '.xlsx')
      : template.fileName;

    if (format === 'xlsx') {
      const wb = XLSX.utils.book_new();
      const wsData = [template.headers];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, 'Template');
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      return res.send(buffer);
    }

    const csvContent = template.headers.join(',') + '\n';
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    return res.send(csvContent);

  } catch (error) {
    console.error('Template download error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate template' });
  }
};

// POST /api/admin/bulk-upload
const handleBulkUpload = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const { storeType } = req.body;
    const csvFile = req.files['csvFile']?.[0];
    const zipFile = req.files['zipFile']?.[0];

    if (!storeType || !csvFile || !zipFile) {
      return res.status(400).json({ success: false, message: 'Missing required data (storeType, csvFile, zipFile)' });
    }

    // 1. Parse Data File
    console.log(`[BULK UPLOAD] Parsing ${csvFile.originalname} for ${storeType}...`);
    const parseResult = FileParser.parse(storeType, csvFile.buffer, csvFile.originalname);
    if (parseResult.errors.length > 0) {
      console.error(`[BULK UPLOAD] Parse errors:`, parseResult.errors);
      return res.status(400).json({ success: false, message: 'Data validation failed', errors: parseResult.errors });
    }
    console.log(`[BULK UPLOAD] Found ${parseResult.products.length} products to process.`);

    // 2. Extract ZIP
    console.log(`[BULK UPLOAD] Extracting ZIP: ${zipFile.originalname}...`);
    const imageFiles = new Map();
    const zip = new JSZip();
    let zipContent;
    try {
      zipContent = await zip.loadAsync(zipFile.buffer);
      console.log(`[BULK UPLOAD] ZIP loaded. Files inside:`, Object.keys(zipContent.files));
    } catch (zipErr) {
      console.error(`[BULK UPLOAD] ZIP load failed:`, zipErr);
      return res.status(400).json({ success: false, message: 'Failed to load ZIP file' });
    }
    
    for (const [relativePath, zipEntry] of Object.entries(zipContent.files)) {
      if (!zipEntry.dir) {
        const fileName = relativePath.split('/').pop() || relativePath;
        const fileContent = await zipEntry.async('nodebuffer');
        imageFiles.set(fileName, fileContent);
      }
    }
    console.log(`[BULK UPLOAD] Extracted ${imageFiles.size} images from ZIP.`);

    // 3. Process Products
    const results = {
      successful: 0,
      failed: 0,
      errors: []
    };

    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif'
    };

    for (const productData of parseResult.products) {
      try {
        console.log(`[BULK UPLOAD] Processing: ${productData.productName}...`);
        
        let imageFileName = productData.imageName;
        let imageBuffer = null;
        let mimeType = 'image/jpeg';

        // 1. Try Exact Match
        if (imageFiles.has(imageFileName)) {
          imageBuffer = imageFiles.get(imageFileName);
        } 
        // 2. Try match without extension (case-insensitive)
        else {
          const zipFileNames = Array.from(imageFiles.keys());
          const match = zipFileNames.find(f => {
            const nameWithoutExt = f.substring(0, f.lastIndexOf('.')) || f;
            return nameWithoutExt.toLowerCase() === imageFileName.toLowerCase();
          });
          
          if (match) {
            imageFileName = match;
            imageBuffer = imageFiles.get(match);
            console.log(`[BULK UPLOAD] Found fuzzy match: ${imageFileName} for ${productData.imageName}`);
          }
        }

        if (!imageBuffer) {
          console.warn(`[BULK UPLOAD] Warning: ${imageFileName} (or similar) not found in ZIP.`);
          results.failed++;
          results.errors.push(`Image "${imageFileName}" not found in ZIP for product "${productData.productName}"`);
          continue;
        }

        const ext = imageFileName.toLowerCase().slice(imageFileName.lastIndexOf('.'));
        mimeType = mimeTypes[ext] || 'image/jpeg';

        // Upload to Cloudinary
        console.log(`[BULK UPLOAD] Uploading ${imageFileName} to Cloudinary...`);
        const uploadResult = await uploadToCloudinary(imageBuffer, imageFileName, mimeType, `nirali-sai-${storeType}`);
        console.log(`[BULK UPLOAD] Upload SUCCESS: ${uploadResult.secure_url}`);

        // Save to DB
        const newProduct = new Product({
          name: productData.productName,
          description: productData.description,
          category: productData.category,
          price: productData.price,
          stock: productData.stock,
          image: uploadResult.secure_url,
          cloudinary_public_id: uploadResult.public_id,
          brand: storeType,
          status: 'Active',
          storeType: storeType,
          attributes: productData.attributes
        });

        await newProduct.save();
        results.successful++;
        console.log(`[BULK UPLOAD] Created product: ${productData.productName}`);
      } catch (err) {
        console.error(`[BULK UPLOAD] ERROR processing ${productData.productName}:`, err.message);
        results.failed++;
        results.errors.push(`Failed to process "${productData.productName}": ${err.message}`);
      }
    }

    console.log(`[BULK UPLOAD] DONE. Successful: ${results.successful}, Failed: ${results.failed}`);
    res.status(200).json({
      success: true,
      message: 'Bulk upload completed',
      results
    });

  } catch (error) {
    console.error('Bulk upload fatal error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during bulk upload' });
  }
};

// @desc    Create a new staff account (Admin only)
const createStaff = async (req, res) => {
  try {
    const User = req.dbModels.User;
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists in this database' });
    }

    const staff = await User.create({
      name,
      email,
      password,
      phone,
      role: 'sales',
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Staff account created successfully',
      data: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        status: staff.status
      }
    });

    // Log activity
    await logActivity(req.dbModels, req.user.id, 'staff_created', `Created staff account: ${staff.email}`, staff._id);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all staff accounts (Admin only)
const getStaff = async (req, res) => {
  try {
    const User = req.dbModels.User;
    const staff = await User.find({ role: 'sales' }).select('-password');
    res.status(200).json({
      success: true,
      count: staff.length,
      data: staff
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle staff status (Admin only)
const toggleStaffStatus = async (req, res) => {
  try {
    const User = req.dbModels.User;
    const staff = await User.findById(req.params.id);
    if (!staff || staff.role !== 'sales') {
      return res.status(404).json({ success: false, message: 'Staff not found' });
    }
    staff.status = staff.status === 'active' ? 'inactive' : 'active';
    await staff.save();
    res.status(200).json({
      success: true,
      message: `Staff account ${staff.status === 'active' ? 'activated' : 'disabled'} successfully`,
      data: staff
    });

    // Log activity
    await logActivity(req.dbModels, req.user.id, 'staff_status_toggled', `${staff.status === 'active' ? 'Activated' : 'Disabled'} staff: ${staff.email}`, staff._id);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const Product = req.dbModels.Product;
    const Order = req.dbModels.Order;
    const Subscriber = req.dbModels.Subscriber;

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [
      totalProducts,
      lowStockProducts,
      totalOrders,
      pendingOrders,
      returnRequests,
      todayOrdersAgg,
      revenueAgg,
      sevenDayOrders,
      totalSubscribers,
      recentProducts,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments({}),
      Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(5).select('name price stock status'),
      Order.countDocuments({}),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'processing', 'packed'] } }),
      Order.countDocuments({ status: { $in: ['returned', 'refund_initiated'] } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfToday }, status: { $nin: ['cancelled', 'refunded'] } } },
        { $group: { _id: null, revenue: { $sum: '$total' }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { status: { $nin: ['cancelled', 'refunded'] } } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
      ]),
      Order.find({
        createdAt: { $gte: sevenDaysAgo },
        status: { $nin: ['cancelled', 'refunded'] },
      }).select('total paymentMethod createdAt'),
      Subscriber.countDocuments({ status: 'active' }),
      Product.find({}).sort({ createdAt: -1 }).limit(5).select('name price stock status createdAt'),
      Order.find({})
        .sort({ createdAt: -1 })
        .limit(6)
        .select('orderNumber total status paymentStatus paymentMethod shippingAddress.firstName shippingAddress.lastName createdAt'),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;
    const validOrderCount = revenueAgg[0]?.count || 0;
    const avgOrderValue = validOrderCount > 0 ? Math.round(totalRevenue / validOrderCount) : 0;
    const todayRevenue = todayOrdersAgg[0]?.revenue || 0;
    const todayOrders = todayOrdersAgg[0]?.count || 0;

    // Build 7-day daily revenue series
    const dayMap = new Map();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      const key = d.toISOString().split('T')[0];
      dayMap.set(key, {
        date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        revenue: 0,
        orders: 0,
      });
    }

    const paymentBreakdown = { online: 0, cod: 0 };
    for (const o of sevenDayOrders) {
      const key = new Date(o.createdAt).toISOString().split('T')[0];
      if (dayMap.has(key)) {
        const entry = dayMap.get(key);
        entry.revenue += Number(o.total || 0);
        entry.orders += 1;
      }
      if (o.paymentMethod === 'cod') {
        paymentBreakdown.cod += 1;
      } else {
        paymentBreakdown.online += 1;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        stats: {
          products: totalProducts,
          lowStockCount: lowStockProducts.length,
          orders: totalOrders,
          pendingOrders,
          returnRequests,
          revenue: totalRevenue,
          todayRevenue,
          todayOrders,
          avgOrderValue,
          subscribers: totalSubscribers,
        },
        revenueSeries: Array.from(dayMap.values()),
        paymentBreakdown,
        lowStockProducts,
        recentProducts,
        recentOrders,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update staff account (Admin only)
const updateStaff = async (req, res) => {
  try {
    const User = req.dbModels.User;
    const { name, email, role, status, phone } = req.body;
    const staff = await User.findById(req.params.id);

    if (!staff || staff.role === 'user') {
      return res.status(404).json({ success: false, message: 'Staff not found' });
    }

    staff.name = name || staff.name;
    staff.email = email || staff.email;
    staff.role = role || staff.role;
    staff.status = status || staff.status;
    staff.phone = phone !== undefined ? phone : staff.phone;

    await staff.save();

    res.status(200).json({
      success: true,
      message: 'Staff account updated successfully',
      data: staff
    });

    // Log activity
    await logActivity(req.dbModels, req.user.id, 'staff_updated', `Updated staff info: ${staff.email}`, staff._id);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete staff account (Admin only)
const deleteStaff = async (req, res) => {
  try {
    const User = req.dbModels.User;
    const staff = await User.findById(req.params.id);
    if (!staff || staff.role === 'user') {
      return res.status(404).json({ success: false, message: 'Staff not found' });
    }

    const staffEmail = staff.email;
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Staff account deleted permanently'
    });

    // Log activity
    await logActivity(req.dbModels, req.user.id, 'delete_product', `Deleted staff account: ${staffEmail}`, req.params.id);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get activity logs
const getActivityLogs = async (req, res) => {
  try {
    const ActivityLog = req.dbModels.ActivityLog;
    const { staffId, action, startDate, endDate, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (staffId) query.userId = staffId;
    if (action) query.action = action;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const logs = await ActivityLog.find(query)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ActivityLog.countDocuments(query);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get staff performance summary
const getStaffPerformance = async (req, res) => {
  try {
    const User = req.dbModels.User;
    const ActivityLog = req.dbModels.ActivityLog;
    const staffList = await User.find({ role: 'sales' }).select('name email status lastLoginAt lastActiveAt');
    
    const performanceData = await Promise.all(staffList.map(async (staff) => {
      const [productsCount, ordersCount] = await Promise.all([
        ActivityLog.countDocuments({ userId: staff._id, action: 'add_product' }),
        ActivityLog.countDocuments({ userId: staff._id, action: 'update_order' })
      ]);

      return {
        _id: staff._id,
        name: staff.name,
        email: staff.email,
        status: staff.status,
        lastLoginAt: staff.lastLoginAt,
        lastActiveAt: staff.lastActiveAt,
        productsCount,
        ordersCount
      };
    }));

    res.status(200).json({
      success: true,
      data: performanceData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get real-time SaaS admin alerts (orders, returns, failed payments, low stock)
const getAdminAlerts = async (req, res) => {
  try {
    const Order = req.dbModels.Order;
    const Product = req.dbModels.Product;

    const [newOrders, returnOrders, failedPayments, lowStockProducts] = await Promise.all([
      Order.find({ status: { $in: ['pending', 'confirmed'] } })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('orderNumber total status paymentMethod shippingAddress createdAt'),
      Order.find({ status: { $in: ['returned', 'refund_initiated'] } })
        .sort({ updatedAt: -1 })
        .limit(10)
        .select('orderNumber total status returnDetails updatedAt'),
      Order.find({ paymentStatus: 'failed' })
        .sort({ updatedAt: -1 })
        .limit(10)
        .select('orderNumber total paymentMethod updatedAt'),
      Product.find({ stock: { $lte: 5 } })
        .sort({ stock: 1 })
        .limit(15)
        .select('name stock price sku updatedAt'),
    ]);

    const alerts = [
      ...newOrders.map((o) => ({
        id: `order-${o._id}-${o.status}`,
        type: 'order',
        severity: o.status === 'pending' ? 'warning' : 'info',
        title: `New Order #${o.orderNumber}`,
        subtitle: `${o.shippingAddress?.firstName || 'Customer'} · ₹${Number(o.total || 0).toLocaleString('en-IN')} (${String(o.paymentMethod || '').toUpperCase()})`,
        href: `/admin/orders/${o._id}`,
        createdAt: o.createdAt,
      })),
      ...returnOrders.map((o) => ({
        id: `return-${o._id}-${o.status}`,
        type: 'return',
        severity: 'urgent',
        title: `Return Request #${o.orderNumber}`,
        subtitle: `${o.returnDetails?.reason || 'Inspection & refund pending'} · ₹${Number(o.total || 0).toLocaleString('en-IN')}`,
        href: `/admin/returns`,
        createdAt: o.updatedAt,
      })),
      ...failedPayments.map((o) => ({
        id: `payment-${o._id}`,
        type: 'payment',
        severity: 'urgent',
        title: `Payment Failed #${o.orderNumber}`,
        subtitle: `₹${Number(o.total || 0).toLocaleString('en-IN')} via ${String(o.paymentMethod || 'online').toUpperCase()}`,
        href: `/admin/payments`,
        createdAt: o.updatedAt,
      })),
      ...lowStockProducts.map((p) => ({
        id: `stock-${p._id}-${p.stock}`,
        type: 'stock',
        severity: Number(p.stock) <= 0 ? 'urgent' : 'warning',
        title: Number(p.stock) <= 0 ? `Out of Stock: ${p.name}` : `Low Stock (${p.stock} left): ${p.name}`,
        subtitle: `₹${Number(p.price || 0).toLocaleString('en-IN')}${p.sku ? ` · SKU: ${p.sku}` : ''}`,
        href: `/admin/products/edit/${p._id}`,
        createdAt: p.updatedAt,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.status(200).json({
      success: true,
      data: {
        alerts,
        counts: {
          orders: newOrders.length,
          returns: returnOrders.length,
          payments: failedPayments.length,
          lowStock: lowStockProducts.length,
          total: alerts.length,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getBulkUploadTemplate,
  handleBulkUpload,
  createStaff,
  getStaff,
  toggleStaffStatus,
  getDashboardStats,
  updateStaff,
  deleteStaff,
  getActivityLogs,
  getStaffPerformance,
  getAdminAlerts
};
