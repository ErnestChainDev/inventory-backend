const express = require('express');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
} = require('../controllers/productController');
const {
  validateProductCreate,
  validateProductUpdate,
  validateMongoId,
  validatePagination,
} = require('../middleware/validation');

const router = express.Router();

// ✅ GET all products with pagination
router.get('/', validatePagination, getAllProducts);

// ✅ GET single product by ID
router.get('/:id', validateMongoId, getProductById);

// ✅ POST create new product
router.post('/', validateProductCreate, createProduct);

// ✅ PUT update product
router.put('/:id', validateMongoId, validateProductUpdate, updateProduct);

// ✅ PATCH update product stock
router.patch('/:id/stock', validateMongoId, updateProduct);

// ✅ DELETE product
router.delete('/:id', validateMongoId, deleteProduct);

module.exports = router;
