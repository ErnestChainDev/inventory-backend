/**
 * Request validation middleware for Inventory/Store
 */

// Validate required fields
const validateRequired = (fields) => {
  return (req, res, next) => {
    const missingFields = [];

    fields.forEach(field => {
      if (!req.body[field] || req.body[field].toString().trim() === '') {
        missingFields.push(field);
      }
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    next();
  };
};

// Validate product creation
const validateProductCreate = (req, res, next) => {
  const { sku, name, price, stock } = req.body;

  if (!sku || !name || price === undefined || stock === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Please provide sku, name, price, and stock',
    });
  }

  if (typeof price !== 'number' || price <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Price must be a positive number',
    });
  }

  if (typeof stock !== 'number' || stock < 0) {
    return res.status(400).json({
      success: false,
      message: 'Stock must be a non-negative number',
    });
  }

  if (sku.trim().length < 3) {
    return res.status(400).json({
      success: false,
      message: 'SKU must be at least 3 characters',
    });
  }

  next();
};

// Validate product update
const validateProductUpdate = (req, res, next) => {
  const { price, stock } = req.body;

  if (price !== undefined && (typeof price !== 'number' || price <= 0)) {
    return res.status(400).json({
      success: false,
      message: 'Price must be a positive number',
    });
  }

  if (stock !== undefined && (typeof stock !== 'number' || stock < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Stock must be a non-negative number',
    });
  }

  next();
};

// Validate supplier creation
const validateSupplierCreate = (req, res, next) => {
  const { name, contact } = req.body;

  if (!name || !contact) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name and contact information',
    });
  }

  if (name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Name must be at least 2 characters',
    });
  }

  if (contact.trim().length < 5) {
    return res.status(400).json({
      success: false,
      message: 'Contact information must be at least 5 characters',
    });
  }

  next();
};

// Validate supplier update
const validateSupplierUpdate = (req, res, next) => {
  const { name, contact } = req.body;

  if (name && name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Name must be at least 2 characters',
    });
  }

  if (contact && contact.trim().length < 5) {
    return res.status(400).json({
      success: false,
      message: 'Contact information must be at least 5 characters',
    });
  }

  next();
};

// Validate order creation
const validateOrderCreate = (req, res, next) => {
  const { items, supplierId } = req.body;

  console.log('🔍 Validating order creation:', { items, supplierId });

  // Required fields check
  if (!supplierId) {
    return res.status(400).json({ success: false, message: 'supplierId is required' });
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Order must have at least one item',
    });
  }

  // Validate each item
  for (const [index, item] of items.entries()) {
    if (!item.productId) {
      return res.status(400).json({
        success: false,
        message: `Item ${index + 1}: productId is required`,
      });
    }

    if (!item.quantity || item.quantity < 1) {
      return res.status(400).json({
        success: false,
        message: `Item ${index + 1}: quantity must be at least 1`,
      });
    }

    if (item.price !== undefined && (typeof item.price !== 'number' || item.price <= 0)) {
      return res.status(400).json({
        success: false,
        message: `Item ${index + 1}: price must be a positive number`,
      });
    }
  }

  console.log('✅ Order validation passed');
  next();
};

// Validate order update
const validateOrderUpdate = (req, res, next) => {
  const { items, status } = req.body;

  if (items && (!Array.isArray(items) || items.length === 0)) {
    return res.status(400).json({
      success: false,
      message: 'Order must have at least one item',
    });
  }

  if (status && !['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Status must be one of: pending, confirmed, processing, shipped, delivered, cancelled',
    });
  }

  next();
};

// Validate Mongo ID
const validateMongoId = (req, res, next) => {
  const { id } = req.params;
  const mongoIdRegex = /^[0-9a-fA-F]{24}$/;

  if (!mongoIdRegex.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format',
    });
  }

  next();
};

// Validate Pagination
const validatePagination = (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  if (isNaN(pageNum) || pageNum < 1) {
    return res.status(400).json({
      success: false,
      message: 'Page must be a positive number',
    });
  }

  if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
    return res.status(400).json({
      success: false,
      message: 'Limit must be between 1 and 100',
    });
  }

  next();
};

module.exports = {
  validateRequired,
  validateProductCreate,
  validateProductUpdate,
  validateSupplierCreate,
  validateSupplierUpdate,
  validateOrderCreate,
  validateOrderUpdate,
  validateMongoId,
  validatePagination,
};
