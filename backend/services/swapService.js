const SwapRequest = require('../models/SwapRequest');
const User = require('../models/User');
const Feedback = require('../models/Feedback');
const AppError = require('../utils/AppError');
const { cleanSkillList } = require('../utils/normalizeSkills');

const POPULATE_FIELDS = 'name email avatar college location skillsOffered skillsWanted averageRating';

const buildSignature = (senderSkills, receiverSkills) => {
  const s = cleanSkillList(senderSkills)
    .map((item) => item.toLowerCase())
    .sort()
    .join(',');
  const r = cleanSkillList(receiverSkills)
    .map((item) => item.toLowerCase())
    .sort()
    .join(',');
  return `${s}::${r}`;
};

const enrichSwapsWithFeedbackFlag = async (swaps, currentUserId) => {
  if (swaps.length === 0) return [];
  const swapIds = swaps.map((s) => s._id);
  const userFeedbacks = await Feedback.find({
    reviewer: currentUserId,
    swapRequest: { $in: swapIds },
  }).select('swapRequest');

  const reviewedSwapIds = new Set(userFeedbacks.map((f) => f.swapRequest.toString()));

  return swaps.map((swap) => {
    const obj = swap.toJSON();
    obj.hasSubmittedFeedback = reviewedSwapIds.has(swap._id.toString());
    return obj;
  });
};

const createSwapRequest = async (
  senderId,
  { receiverId, skillsOfferedBySender, skillsOfferedByReceiver, message = '' }
) => {
  if (!receiverId) {
    throw new AppError('Receiver user ID is required', 400);
  }
  if (senderId.toString() === receiverId.toString()) {
    throw new AppError('You cannot send a swap request to yourself', 400);
  }

  const receiver = await User.findById(receiverId);
  if (!receiver) {
    throw new AppError('Target student does not exist', 404);
  }

  const cleanedSenderSkills = cleanSkillList(skillsOfferedBySender);
  const cleanedReceiverSkills = cleanSkillList(skillsOfferedByReceiver);

  if (cleanedSenderSkills.length === 0 || cleanedReceiverSkills.length === 0) {
    throw new AppError('Select at least one skill you offer and one skill you want to learn', 400);
  }

  const exchangeSignature = buildSignature(cleanedSenderSkills, cleanedReceiverSkills);

  const existingPending = await SwapRequest.findOne({
    sender: senderId,
    receiver: receiverId,
    exchangeSignature,
    status: 'Pending',
  });

  if (existingPending) {
    throw new AppError(
      'You already have a pending swap request with this student for the same skill exchange',
      409
    );
  }

  const swap = await SwapRequest.create({
    sender: senderId,
    receiver: receiverId,
    skillsOfferedBySender: cleanedSenderSkills,
    skillsOfferedByReceiver: cleanedReceiverSkills,
    exchangeSignature,
    message: message.trim(),
    status: 'Pending',
  });

  await swap.populate([
    { path: 'sender', select: POPULATE_FIELDS },
    { path: 'receiver', select: POPULATE_FIELDS },
  ]);

  return swap.toJSON();
};

const getIncomingSwaps = async (userId) => {
  const swaps = await SwapRequest.find({ receiver: userId })
    .populate('sender', POPULATE_FIELDS)
    .populate('receiver', POPULATE_FIELDS)
    .sort({ createdAt: -1 });

  return enrichSwapsWithFeedbackFlag(swaps, userId);
};

const getOutgoingSwaps = async (userId) => {
  const swaps = await SwapRequest.find({ sender: userId })
    .populate('sender', POPULATE_FIELDS)
    .populate('receiver', POPULATE_FIELDS)
    .sort({ createdAt: -1 });

  return enrichSwapsWithFeedbackFlag(swaps, userId);
};

const acceptSwapRequest = async (swapId, userId) => {
  const swap = await SwapRequest.findById(swapId);
  if (!swap) {
    throw new AppError('Swap request not found', 404);
  }
  if (swap.receiver.toString() !== userId.toString()) {
    throw new AppError('Only the recipient can accept this swap request', 403);
  }
  if (swap.status !== 'Pending') {
    throw new AppError(`Cannot accept a swap request with status "${swap.status}"`, 400);
  }

  swap.status = 'Accepted';
  await swap.save();
  await swap.populate([
    { path: 'sender', select: POPULATE_FIELDS },
    { path: 'receiver', select: POPULATE_FIELDS },
  ]);
  return swap.toJSON();
};

const rejectSwapRequest = async (swapId, userId) => {
  const swap = await SwapRequest.findById(swapId);
  if (!swap) {
    throw new AppError('Swap request not found', 404);
  }
  if (swap.receiver.toString() !== userId.toString()) {
    throw new AppError('Only the recipient can reject this swap request', 403);
  }
  if (swap.status !== 'Pending') {
    throw new AppError(`Cannot reject a swap request with status "${swap.status}"`, 400);
  }

  swap.status = 'Rejected';
  await swap.save();
  await swap.populate([
    { path: 'sender', select: POPULATE_FIELDS },
    { path: 'receiver', select: POPULATE_FIELDS },
  ]);
  return swap.toJSON();
};

const cancelSwapRequest = async (swapId, userId) => {
  const swap = await SwapRequest.findById(swapId);
  if (!swap) {
    throw new AppError('Swap request not found', 404);
  }
  if (swap.sender.toString() !== userId.toString()) {
    throw new AppError('Only the sender can cancel this swap request', 403);
  }
  if (swap.status !== 'Pending') {
    throw new AppError(`Only pending requests can be cancelled (current: "${swap.status}")`, 400);
  }

  swap.status = 'Cancelled';
  await swap.save();
  await swap.populate([
    { path: 'sender', select: POPULATE_FIELDS },
    { path: 'receiver', select: POPULATE_FIELDS },
  ]);
  return swap.toJSON();
};

const completeSwapRequest = async (swapId, userId) => {
  const swap = await SwapRequest.findById(swapId);
  if (!swap) {
    throw new AppError('Swap request not found', 404);
  }

  const isParticipant =
    swap.sender.toString() === userId.toString() ||
    swap.receiver.toString() === userId.toString();

  if (!isParticipant) {
    throw new AppError('Only participants of this swap can mark it completed', 403);
  }

  if (swap.status !== 'Accepted' && swap.status !== 'Completed') {
    throw new AppError(
      `Only accepted swaps can be marked completed (current: "${swap.status}")`,
      400
    );
  }

  swap.status = 'Completed';
  if (!swap.completedBy.some((id) => id.toString() === userId.toString())) {
    swap.completedBy.push(userId);
  }
  await swap.save();

  await swap.populate([
    { path: 'sender', select: POPULATE_FIELDS },
    { path: 'receiver', select: POPULATE_FIELDS },
  ]);

  const enriched = await enrichSwapsWithFeedbackFlag([swap], userId);
  return enriched[0];
};

module.exports = {
  createSwapRequest,
  getIncomingSwaps,
  getOutgoingSwaps,
  acceptSwapRequest,
  rejectSwapRequest,
  cancelSwapRequest,
  completeSwapRequest,
};
