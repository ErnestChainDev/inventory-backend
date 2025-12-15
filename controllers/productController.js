const Product = require('../models/Product');

// @desc    Get all products with pagination and filtering
// @route   GET /api/products?page=1&limit=10&category=electronics
// @access  Public
exports.getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, minStock } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (category) filter.category = category;
    if (minStock) filter.stock = { $gte: parseInt(minStock) };

    const products = await Product.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Public
exports.createProduct = async (req, res) => {
  try {
    const { sku, name, price, stock, category, description } = req.body;

    // Validation
    if (!sku || !name || price === undefined || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide sku, name, price, and stock',
      });
    }

    const product = await Product.create({
      sku: sku.toUpperCase(),
      name,
      price: Number(price),
      stock: Number(stock),
      category: category || 'general',
      description: description || '',
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: `SKU ${error.keyValue.sku} already exists`,
      });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Public
exports.updateProduct = async (req, res) => {
  try {
    const { sku, name, price, stock, category, description } = req.body;

    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Update fields
    if (sku) product.sku = sku.toUpperCase();
    if (name) product.name = name;
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Number(stock);
    if (category) product.category = category;
    if (description !== undefined) product.description = description;

    await product.save();

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: `SKU ${error.keyValue.sku} already exists`,
      });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Public
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, message: 'Product deleted successfully', data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product stock
// @route   PATCH /api/products/:id/stock
// @access  Public
exports.updateStock = async (req, res) => {
  try {
    const { stock, operation = 'set' } = req.body; // operation: 'set', 'add', 'subtract'

    if (stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Stock value is required',
      });
    }

    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    switch (operation) {
      case 'add':
        product.stock += Number(stock);
        break;
      case 'subtract':
        const newStock = product.stock - Number(stock);
        if (newStock < 0) {
          return res.status(400).json({
            success: false,
            message: 'Insufficient stock',
          });
        }
        product.stock = newStock;
        break;
      case 'set':
      default:
        if (Number(stock) < 0) {
          return res.status(400).json({
            success: false,
            message: 'Stock cannot be negative',
          });
        }
        product.stock = Number(stock);
    }

    await product.save();

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
