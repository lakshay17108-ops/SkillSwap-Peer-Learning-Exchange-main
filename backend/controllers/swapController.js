const asyncHandler = require('../utils/asyncHandler');
const swapService = require('../services/swapService');

const createSwap = asyncHandler(async (req, res) => {
  const swap = await swapService.createSwapRequest(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Swap request sent',
    data: { swap },
  });
});

const getIncoming = asyncHandler(async (req, res) => {
  const swaps = await swapService.getIncomingSwaps(req.user._id);
  res.status(200).json({
    success: true,
    data: { swaps },
  });
});

const getOutgoing = asyncHandler(async (req, res) => {
  const swaps = await swapService.getOutgoingSwaps(req.user._id);
  res.status(200).json({
    success: true,
    data: { swaps },
  });
});

const acceptSwap = asyncHandler(async (req, res) => {
  const swap = await swapService.acceptSwapRequest(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    message: 'Swap request accepted',
    data: { swap },
  });
});

const rejectSwap = asyncHandler(async (req, res) => {
  const swap = await swapService.rejectSwapRequest(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    message: 'Swap request declined',
    data: { swap },
  });
});

const cancelSwap = asyncHandler(async (req, res) => {
  const swap = await swapService.cancelSwapRequest(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    message: 'Swap request cancelled',
    data: { swap },
  });
});

const completeSwap = asyncHandler(async (req, res) => {
  const swap = await swapService.completeSwapRequest(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    message: 'Swap marked as completed',
    data: { swap },
  });
});

module.exports = {
  createSwap,
  getIncoming,
  getOutgoing,
  acceptSwap,
  rejectSwap,
  cancelSwap,
  completeSwap,
};
