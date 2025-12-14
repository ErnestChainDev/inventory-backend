const express = require('express');
const {
  getAllLoans,
  getLoanById,
  createLoan,
  updateLoan,
  deleteLoan,
} = require('../controllers/loanController');
const {
  validateLoanCreate,
  validateLoanUpdate,
  validateMongoId,
  validatePagination,
} = require('../middleware/validation');

const router = express.Router();

router.get('/',    validatePagination, getAllLoans);
router.get('/:id', validateMongoId,    getLoanById);
router.post('/',   validateLoanCreate, createLoan);
router.put('/:id',  validateMongoId, validateLoanUpdate, updateLoan);
router.delete('/:id', validateMongoId, deleteLoan);

module.exports = router;
