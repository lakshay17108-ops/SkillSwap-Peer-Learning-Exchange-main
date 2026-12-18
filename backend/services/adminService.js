const User = require('../models/User');
const SwapRequest = require('../models/SwapRequest');
const Feedback = require('../models/Feedback');
const AppError = require('../utils/AppError');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getAllUsers = async ({ q, role, page = 1, limit = 50 }) => {
  const filter = {};
  if (role && ['student', 'admin'].includes(role)) {
    filter.role = role;
  }
  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { college: regex },
      { skillsOffered: regex },
      { skillsWanted: regex },
    ];
  }

  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (parsedPage - 1) * parsedLimit;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parsedLimit),
    User.countDocuments(filter),
  ]);

  return {
    users,
    total,
    page: parsedPage,
    totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
  };
};

const getAdminStats = async () => {
  const [
    totalUsers,
    totalSwapRequests,
    completedSwaps,
    pendingRequests,
    acceptedSwaps,
    totalFeedback,
    recentFeedback,
  ] = await Promise.all([
    User.countDocuments(),
    SwapRequest.countDocuments(),
    SwapRequest.countDocuments({ status: 'Completed' }),
    SwapRequest.countDocuments({ status: 'Pending' }),
    SwapRequest.countDocuments({ status: 'Accepted' }),
    Feedback.countDocuments(),
    Feedback.find()
      .populate('reviewer', 'name email avatar')
      .populate('reviewedUser', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(20),
  ]);

  return {
    totalUsers,
    totalSwapRequests,
    completedSwaps,
    pendingRequests,
    acceptedSwaps,
    totalFeedback,
    recentFeedback,
  };
};

const removeUser = async (targetUserId, actingAdminId) => {
  if (targetUserId.toString() === actingAdminId.toString()) {
    throw new AppError('Administrators cannot delete their own account', 400);
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  await Promise.all([
    SwapRequest.deleteMany({ $or: [{ sender: targetUserId }, { receiver: targetUserId }] }),
    Feedback.deleteMany({ $or: [{ reviewer: targetUserId }, { reviewedUser: targetUserId }] }),
    User.findByIdAndDelete(targetUserId),
  ]);

  return { deletedUserId: targetUserId, email: user.email };
};

module.exports = {
  getAllUsers,
  getAdminStats,
  removeUser,
};
