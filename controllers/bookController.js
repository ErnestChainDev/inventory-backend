const Book = require('../models/Book');

// GET ALL BOOKS (pag‑paginate)
exports.getAllBooks = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, title, author } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (title) filter.title = new RegExp(title, 'i');
    if (author) filter.author = new RegExp(author, 'i');

    const books = await Book.find(filter)
      .skip(skip)
      .limit(Number(limit))
      .sort({ title: 1 });

    const total = await Book.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: books,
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

// GET BOOK BY ID
exports.getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

// CREATE BOOK
exports.createBook = async (req, res, next) => {
  try {
    const { isbn, title, author, copies } = req.body;
    const book = await Book.create({ isbn, title, author, copies });
    res.status(201).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

// UPDATE BOOK
exports.updateBook = async (req, res, next) => {
  try {
    const updates = req.body;
    const book = await Book.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

// DELETE BOOK
exports.deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, message: 'Book deleted', data: book });
  } catch (err) {
    next(err);
  }
};
