const asyncHandler = require('../utils/asyncHandler');
const feedbackService = require('../services/feedbackService');

const submitFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.createFeedback(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Feedback submitted successfully',
    data: { feedback },
  });
});

const getFeedbackByUser = asyncHandler(async (req, res) => {
  const result = await feedbackService.getUserFeedback(req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = { submitFeedback, getFeedbackByUser };
