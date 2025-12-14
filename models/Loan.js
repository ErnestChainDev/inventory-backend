const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: [true, 'Member ID is required'],
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book ID is required'],
    },
    loanedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    dueAt: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    returnedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

/* Pre‑validation – due date must be after loaned date */
loanSchema.pre('validate', function () {
  if (this.loanedAt && this.dueAt && this.dueAt <= this.loanedAt) {
    this.invalidate('dueAt', 'Due date must be after loan date');
  }
});

module.exports = mongoose.model('Loan', loanSchema);
