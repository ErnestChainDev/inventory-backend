const express = require('express');
const expressRouter = express.Router();

const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require('../controllers/bookController');
const {
  validateBookCreate,
  validateBookUpdate,
  validateMongoId,
  validatePagination,
} = require('../middleware/validation');

const router = express.Router();

router.get('/',    validatePagination, getAllBooks);
router.get('/:id', validateMongoId,    getBookById);
router.post('/',   validateBookCreate, createBook);
router.put('/:id',  validateMongoId, validateBookUpdate, updateBook);
router.delete('/:id', validateMongoId, deleteBook);

module.exports = router;
