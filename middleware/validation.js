// --- BOOK VALIDATION -------------------------------------------------
const validateBookCreate = (req, res, next) => {
  const { isbn, title, author, copies } = req.body;
  if (!isbn || !title || !author || copies === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Please provide isbn, title, author and copies',
    });
  }
  if (typeof copies !== 'number' || copies < 0) {
    return res.status(400).json({
      success: false,
      message: 'Copies must be a non‑negative number',
    });
  }
  next();
};

const validateBookUpdate = (req, res, next) => {
  const { copies } = req.body;
  if (copies !== undefined && (typeof copies !== 'number' || copies < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Copies must be a non‑negative number',
    });
  }
  next();
};

// --- MEMBER VALIDATION -----------------------------------------------
const validateMemberCreate = (req, res, next) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name and email',
    });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email address',
    });
  }
  next();
};

const validateMemberUpdate = (req, res, next) => {
  const { email, name } = req.body;
  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address',
      });
    }
  }
  if (name && name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Name must be at least 2 characters',
    });
  }
  next();
};

// --- LOAN VALIDATION -------------------------------------------------
const validateLoanCreate = (req, res, next) => {
  const { memberId, bookId, loanedAt, dueAt } = req.body;
  if (!memberId || !bookId || !loanedAt || !dueAt) {
    return res.status(400).json({
      success: false,
      message: 'memberId, bookId, loanedAt and dueAt are required',
    });
  }
  const loaned = new Date(loanedAt);
  const due = new Date(dueAt);
  if (isNaN(loaned) || isNaN(due)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date format (use ISO string or YYYY‑MM‑DD)',
    });
  }
  if (due <= loaned) {
    return res.status(400).json({
      success: false,
      message: 'Due date must be after loaned date',
    });
  }
  next();
};

const mongoose = require('mongoose');

const validateMongoId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format',
    });
  }
  next();
};


const validateLoanUpdate = (req, res, next) => {
  const { loanedAt, dueAt, returnedAt } = req.body;
  if (loanedAt && dueAt) {
    const loaned = new Date(loanedAt);
    const due = new Date(dueAt);
    if (due <= loaned) {
      return res.status(400).json({
        success: false,
        message: 'Due date must be after loaned date',
      });
    }
  }
  if (returnedAt && isNaN(new Date(returnedAt))) {
    return res.status(400).json({
      success: false,
      message: 'Invalid returnedAt date',
    });
  }
  next();
};

const validatePagination = (req, res, next) => {
  const { page, limit } = req.query;

  if (page && (!Number.isInteger(Number(page)) || page < 1)) {
    return res.status(400).json({
      success: false,
      message: 'Page must be a positive integer',
    });
  }

  if (limit && (!Number.isInteger(Number(limit)) || limit < 1)) {
    return res.status(400).json({
      success: false,
      message: 'Limit must be a positive integer',
    });
  }

  next();
};


module.exports = {
  validateBookCreate,
  validateBookUpdate,
  validateMemberCreate,
  validateMemberUpdate,
  validateLoanCreate,
  validateLoanUpdate,
  validateMongoId,
  validatePagination,
};
