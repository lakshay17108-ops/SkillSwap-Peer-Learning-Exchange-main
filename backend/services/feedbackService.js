const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const SwapRequest = require('../models/SwapRequest');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const recalculateUserRating = async (userId) => {
  const stats = await Feedback.aggregate([
    { $match: { reviewedUser: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$reviewedUser',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(userId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
    });
  } else {
    await User.findByIdAndUpdate(userId, {
      averageRating: 0,
      reviewCount: 0,
    });
  }
};

const createFeedback = async (reviewerId, { swapRequestId, rating, comment }) => {
  if (!swapRequestId || !mongoose.Types.ObjectId.isValid(swapRequestId)) {
    throw new AppError('Valid swapRequestId is required', 400);
  }

  const parsedRating = Number(rating);
  if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new AppError('Rating must be a number between 1 and 5', 400);
  }

  if (!comment || comment.trim().length < 5) {
    throw new AppError('Please provide a written review of at least 5 characters', 400);
  }

  const swap = await SwapRequest.findById(swapRequestId);
  if (!swap) {
    throw new AppError('Swap session not found', 404);
  }

  if (swap.status !== 'Completed') {
    throw new AppError('Feedback can only be submitted after the swap is completed', 400);
  }

  const isSender = swap.sender.toString() === reviewerId.toString();
  const isReceiver = swap.receiver.toString() === reviewerId.toString();

  if (!isSender && !isReceiver) {
    throw new AppError('Only participants in this completed swap can submit feedback', 403);
  }

  const reviewedUserId = isSender ? swap.receiver : swap.sender;

  const existing = await Feedback.findOne({
    reviewer: reviewerId,
    swapRequest: swapRequestId,
  });

  if (existing) {
    throw new AppError('You have already submitted feedback for this swap session', 409);
  }

  const feedback = await Feedback.create({
    reviewer: reviewerId,
    reviewedUser: reviewedUserId,
    swapRequest: swapRequestId,
    rating: Math.round(parsedRating),
    comment: comment.trim(),
  });

  await recalculateUserRating(reviewedUserId);

  await feedback.populate([
    { path: 'reviewer', select: 'name avatar college' },
    { path: 'reviewedUser', select: 'name avatar college' },
    { path: 'swapRequest', select: 'skillsOfferedBySender skillsOfferedByReceiver status' },
  ]);

  return feedback;
};

const getUserFeedback = async (userId) => {
  const user = await User.findById(userId).select('name averageRating reviewCount');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const reviews = await Feedback.find({ reviewedUser: userId })
    .populate('reviewer', 'name avatar college')
    .populate('swapRequest', 'skillsOfferedBySender skillsOfferedByReceiver createdAt')
    .sort({ createdAt: -1 });

  return {
    averageRating: user.averageRating,
    reviewCount: user.reviewCount,
    reviews,
  };
};

module.exports = {
  createFeedback,
  getUserFeedback,
  recalculateUserRating,
};
