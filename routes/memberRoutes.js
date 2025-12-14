const express = require('express');
const expressRouter = express.Router();

const {
  getAllMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
} = require('../controllers/memberController');
const {
  validateMemberCreate,
  validateMemberUpdate,
  validateMongoId,
  validatePagination,
} = require('../middleware/validation');

const router = express.Router();

router.get('/',    validatePagination, getAllMembers);
router.get('/:id', validateMongoId,    getMemberById);
router.post('/',   validateMemberCreate, createMember);
router.put('/:id',  validateMongoId, validateMemberUpdate, updateMember);
router.delete('/:id', validateMongoId, deleteMember);

module.exports = router;
