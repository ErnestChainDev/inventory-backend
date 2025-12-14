const Loan   = require('../models/Loan');
const Book   = require('../models/Book');
const Member = require('../models/Member');

// GET ALL LOANS (pag‑paginate + optional filters)
exports.getAllLoans = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, memberId, bookId, overdue } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (memberId) filter.memberId = memberId;
    if (bookId)   filter.bookId   = bookId;
    if (overdue === 'true') filter.returnedAt = null; // not yet returned

    const loans = await Loan.find(filter)
      .populate('memberId', 'name email')
      .populate('bookId', 'title author isbn')
      .skip(skip)
      .limit(Number(limit))
      .sort({ loanedAt: -1 });

    const total = await Loan.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: loans,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET LOAN BY ID
exports.getLoanById = async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('memberId', 'name email')
      .populate('bookId', 'title author isbn');

    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    res.status(200).json({ success: true, data: loan });
  } catch (err) {
    next(err);
  }
};

// CREATE LOAN
exports.createLoan = async (req, res, next) => {
  try {
    const { memberId, bookId, loanedAt, dueAt } = req.body;

    // Verify member & book existence
    const member = await Member.findById(memberId);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

    // Ensure there is at least 1 copy available
    const activeLoans = await Loan.countDocuments({ bookId, returnedAt: null });
    if (book.copies - activeLoans <= 0) {
      return res.status(400).json({ success: false, message: 'No copies available for loan' });
    }

    const loan = await Loan.create({
      memberId,
      bookId,
      loanedAt: new Date(loanedAt),
      dueAt: new Date(dueAt),
    });

    await loan.populate([
      { path: 'memberId', select: 'name email' },
      { path: 'bookId',   select: 'title author isbn' }
    ]);

    res.status(201).json({ success: true, data: loan });
  } catch (err) {
    next(err);
  }
};

// UPDATE LOAN (e.g., return a book)
exports.updateLoan = async (req, res, next) => {
  try {
    const updates = req.body; // allowed: returnedAt, dueAt
    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }

    if (updates.returnedAt) loan.returnedAt = new Date(updates.returnedAt);
    if (updates.dueAt)      loan.dueAt      = new Date(updates.dueAt);

    await loan.save();

    await loan.populate([
      { path: 'memberId', select: 'name email' },
      { path: 'bookId',   select: 'title author isbn' }
    ]);

    res.status(200).json({ success: true, data: loan });
  } catch (err) {
    next(err);
  }
};

// DELETE LOAN (rarely needed, but kept for completeness)
exports.deleteLoan = async (req, res, next) => {
  try {
    const loan = await Loan.findByIdAndDelete(req.params.id);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    res.status(200).json({ success: true, message: 'Loan deleted', data: loan });
  } catch (err) {
    next(err);
  }
};
