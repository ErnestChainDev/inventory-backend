const express = require('express');
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const {
  validateOrderCreate,
  validateOrderUpdate,
  validateMongoId,
  validatePagination,
} = require('../middleware/validation');

const router = express.Router();

// ✅ GET all orders with pagination
router.get('/', validatePagination, getAllOrders);

// ✅ GET single order by ID
router.get('/:id', validateMongoId, getOrderById);

// ✅ POST create new order
router.post('/', validateOrderCreate, createOrder);

// ✅ PUT update order
router.put('/:id', validateMongoId, validateOrderUpdate, updateOrder);

// ✅ PATCH update order status
router.patch('/:id/status', validateMongoId, updateOrderStatus);

// ✅ DELETE order
router.delete('/:id', validateMongoId, deleteOrder);

module.exports = router;
