const express = require('express');
const {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierOrders,
} = require('../controllers/supplierController');
const {
  validateSupplierCreate,
  validateSupplierUpdate,
  validateMongoId,
  validatePagination,
} = require('../middleware/validation');

const router = express.Router();

// ✅ GET all suppliers with pagination
router.get('/', validatePagination, getAllSuppliers);

// ✅ GET single supplier by ID
router.get('/:id', validateMongoId, getSupplierById);

// ✅ POST create new supplier
router.post('/', validateSupplierCreate, createSupplier);

// ✅ PUT update supplier
router.put('/:id', validateMongoId, validateSupplierUpdate, updateSupplier);

// ✅ DELETE supplier
router.delete('/:id', validateMongoId, deleteSupplier);

// ✅ GET supplier's orders
router.get('/:id/orders', validateMongoId, getSupplierOrders);

module.exports = router;
