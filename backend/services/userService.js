const User = require('../models/User');
const Skill = require('../models/Skill');
const Feedback = require('../models/Feedback');
const AppError = require('../utils/AppError');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getMyProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  const reviews = await Feedback.find({ reviewedUser: userId })
    .populate('reviewer', 'name avatar college')
    .sort({ createdAt: -1 })
    .limit(10);

  return { user, reviews };
};

const updateMyProfile = async (userId, updates) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const allowedFields = [
    'name',
    'bio',
    'avatar',
    'college',
    'location',
    'skillsOffered',
    'skillsWanted',
    'availability',
  ];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      user[field] = updates[field];
    }
  }

  await user.save();
  return user;
};

const searchUsers = async ({ q, offered, wanted, category, currentUserId, page = 1, limit = 24 }) => {
  const filter = {};
  if (currentUserId) {
    filter._id = { $ne: currentUserId };
  }

  const andConditions = [];

  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    andConditions.push({
      $or: [
        { name: regex },
        { bio: regex },
        { college: regex },
        { location: regex },
        { skillsOffered: regex },
        { skillsWanted: regex },
      ],
    });
  }

  if (offered && offered.trim()) {
    const terms = offered
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => new RegExp(escapeRegex(s), 'i'));
    if (terms.length > 0) {
      andConditions.push({ skillsOffered: { $in: terms } });
    }
  }

  if (wanted && wanted.trim()) {
    const terms = wanted
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => new RegExp(escapeRegex(s), 'i'));
    if (terms.length > 0) {
      andConditions.push({ skillsWanted: { $in: terms } });
    }
  }

  if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
    const categorySkills = await Skill.find({
      category: new RegExp(`^${escapeRegex(category.trim())}$`, 'i'),
    }).select('normalizedName');
    const skillNames = categorySkills.map((s) => s.normalizedName);
    if (skillNames.length > 0) {
      andConditions.push({
        $or: [
          { skillsOfferedNormalized: { $in: skillNames } },
          { skillsOffered: new RegExp(escapeRegex(category.trim()), 'i') },
        ],
      });
    } else {
      andConditions.push({
        skillsOffered: new RegExp(escapeRegex(category.trim()), 'i'),
      });
    }
  }

  if (andConditions.length > 0) {
    filter.$and = andConditions;
  }

  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 24));
  const skip = (parsedPage - 1) * parsedLimit;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(parsedLimit),
    User.countDocuments(filter),
  ]);

  return {
    users,
    total,
    page: parsedPage,
    totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
  };
};

const getUserProfileById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Student profile not found', 404);
  }

  const reviews = await Feedback.find({ reviewedUser: userId })
    .populate('reviewer', 'name avatar college')
    .sort({ createdAt: -1 })
    .limit(20);

  return { user, reviews };
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  searchUsers,
  getUserProfileById,
};
