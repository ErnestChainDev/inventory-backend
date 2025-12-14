const Book   = require('../models/Book');
const Member = require('../models/Member');
const Loan   = require('../models/Loan');

const seedLibraryData = async () => {
  try {
    // wipe old data
    await Promise.all([Book.deleteMany(), Member.deleteMany(), Loan.deleteMany()]);
    console.log('🗑️  Cleared library collections');

    // Books
    const books = await Book.insertMany([
      { isbn: '978-0140449136', title: 'The Odyssey', author: 'Homer', copies: 5 },
      { isbn: '978-0061120084', title: 'To Kill a Mockingbird', author: 'Harper Lee', copies: 3 },
      { isbn: '978-0307277671', title: 'The Road', author: 'Cormac McCarthy', copies: 4 },
      { isbn: '978-0451524935', title: '1984', author: 'George Orwell', copies: 6 },
    ]);
    console.log('✅ Created books');

    // Members
    const members = await Member.insertMany([
      { name: 'Ana Santos', email: 'ana.santos@example.com' },
      { name: 'Luis Reyes', email: 'luis.reyes@example.com' },
      { name: 'Mira Lee',   email: 'mira.lee@example.com' },
    ]);
    console.log('✅ Created members');

    // Sample loans
    const today   = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    await Loan.insertMany([
      {
        memberId: members[0]._id,
        bookId:   books[0]._id,
        loanedAt: today,
        dueAt:    nextWeek,
      },
      {
        memberId: members[1]._id,
        bookId:   books[2]._id,
        loanedAt: today,
        dueAt:    nextWeek,
        returnedAt: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000),
      },
    ]);
    console.log('✅ Created loans');
    console.log('✅ Library seed completed');
  } catch (err) {
    console.error('❌ Seed error:', err);
    throw err;
  }
};

module.exports = seedLibraryData;
