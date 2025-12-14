const Member = require('../models/Member');

// GET ALL MEMBERS (pag‑paginate)
exports.getAllMembers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, name, email } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (name) filter.name = new RegExp(name, 'i');
    if (email) filter.email = new RegExp(email, 'i');

    const members = await Member.find(filter)
      .skip(skip)
      .limit(Number(limit))
      .sort({ name: 1 });

    const total = await Member.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: members,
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

// GET MEMBER BY ID
exports.getMemberById = async (req, res, next) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.status(200).json({ success: true, data: member });
  } catch (err) {
    next(err);
  }
};

// CREATE MEMBER
exports.createMember = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const member = await Member.create({ name, email });
    res.status(201).json({ success: true, data: member });
  } catch (err) {
    next(err);
  }
};

// UPDATE MEMBER
exports.updateMember = async (req, res, next) => {
  try {
    const updates = req.body;
    const member = await Member.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.status(200).json({ success: true, data: member });
  } catch (err) {
    next(err);
  }
};

// DELETE MEMBER
exports.deleteMember = async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.status(200).json({ success: true, message: 'Member deleted', data: member });
  } catch (err) {
    next(err);
  }
};
