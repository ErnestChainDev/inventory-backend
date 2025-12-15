const Order = require('../models/Order');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');

// ==============================================
// GET ALL ORDERS
// ==============================================
exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('supplierId', 'name contact')
      .populate('items.productId', 'sku name price')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==============================================
// GET ORDER BY ID
// ==============================================
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('supplierId')
      .populate('items.productId');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// ==============================================
// CREATE ORDER
// ==============================================
exports.createOrder = async (req, res, next) => {
  try {
    const { items, supplierId, status, notes } = req.body;

    console.log('📥 Order data received:', req.body);

    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must have at least one item',
      });
    }

    if (!supplierId) {
      return res.status(400).json({
        success: false,
        message: 'Supplier ID is required',
      });
    }

    // Verify supplier exists
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    // Verify all products exist and have sufficient stock
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.productId} not found`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`,
        });
      }

      // Use current product price if not provided
      if (!item.price) {
        item.price = product.price;
      }
    }

    // Create order
    const order = await Order.create({
      items,
      supplierId,
      status: status || 'pending',
      notes: notes || '',
    });

    // Update product stock (reserve stock)
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } }
      );
    }

    // Populate references
    await order.populate([
      { path: 'supplierId' },
      { path: 'items.productId' }
    ]);

    console.log('✅ Order created:', order);

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// ==============================================
// UPDATE ORDER
// ==============================================
exports.updateOrder = async (req, res, next) => {
  try {
    const { items, supplierId, status, notes } = req.body;

    console.log('📥 Update data received:', req.body);

    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // If updating supplier
    if (supplierId) {
      const supplier = await Supplier.findById(supplierId);
      if (!supplier) {
        return res.status(404).json({ success: false, message: 'Supplier not found' });
      }
      order.supplierId = supplierId;
    }

    // If updating items, handle stock changes
    if (items && Array.isArray(items)) {
      // Return old items to stock
      for (const oldItem of order.items) {
        await Product.findByIdAndUpdate(
          oldItem.productId,
          { $inc: { stock: oldItem.quantity } }
        );
      }

      // Check new items availability
      for (const item of items) {
        const product = await Product.findById(item.productId);
        if (!product) {
          return res.status(404).json({
            success: false,
            message: `Product ${item.productId} not found`,
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for product ${product.name}`,
          });
        }

        if (!item.price) {
          item.price = product.price;
        }
      }

      order.items = items;

      // Deduct new items from stock
      for (const item of items) {
        await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: -item.quantity } }
        );
      }
    }

    // Update other fields
    if (status) order.status = status;
    if (notes !== undefined) order.notes = notes;

    await order.save();

    // Populate references
    await order.populate([
      { path: 'supplierId' },
      { path: 'items.productId' }
    ]);

    console.log('✅ Order updated:', order);

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// ==============================================
// DELETE ORDER
// ==============================================
exports.deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Return items to stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: item.quantity } }
      );
    }

    await order.deleteOne();

    console.log('✅ Order deleted:', order._id);

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// ==============================================
// UPDATE ORDER STATUS
// ==============================================
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    await order.populate([
      { path: 'supplierId' },
      { path: 'items.productId' }
    ]);

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
