const Supplier = require('../models/Supplier');

// @desc    Get all suppliers with pagination
// @route   GET /api/suppliers?page=1&limit=10
// @access  Public
exports.getAllSuppliers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const suppliers = await Supplier.find()
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Supplier.countDocuments();

    res.status(200).json({
      success: true,
      data: suppliers,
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

// @desc    Get single supplier by ID
// @route   GET /api/suppliers/:id
// @access  Public
exports.getSupplierById = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    res.status(200).json({ success: true, data: supplier });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new supplier
// @route   POST /api/suppliers
// @access  Public
exports.createSupplier = async (req, res) => {
  try {
    const { name, contact } = req.body;

    // Validation
    if (!name || !contact) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name and contact information',
      });
    }

    const supplier = await Supplier.create({
      name,
      contact,
      email: req.body.email || '',
      phone: req.body.phone || '',
      address: req.body.address || '',
    });

    res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update supplier
// @route   PUT /api/suppliers/:id
// @access  Public
exports.updateSupplier = async (req, res) => {
  try {
    const { name, contact, email, phone, address } = req.body;

    let supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    // Update fields
    if (name) supplier.name = name;
    if (contact) supplier.contact = contact;
    if (email !== undefined) supplier.email = email;
    if (phone !== undefined) supplier.phone = phone;
    if (address !== undefined) supplier.address = address;

    await supplier.save();

    res.status(200).json({ success: true, data: supplier });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete supplier
// @route   DELETE /api/suppliers/:id
// @access  Public
exports.deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);

    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    res.status(200).json({ success: true, message: 'Supplier deleted successfully', data: supplier });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get supplier's orders
// @route   GET /api/suppliers/:id/orders
// @access  Public
exports.getSupplierOrders = async (req, res) => {
  try {
    const Order = require('../models/Order');
    
    const orders = await Order.find({ supplierId: req.params.id })
      .populate('items.productId', 'sku name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
