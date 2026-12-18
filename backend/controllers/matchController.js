const asyncHandler = require('../utils/asyncHandler');
const matchService = require('../services/matchService');

const getPerfectMatches = asyncHandler(async (req, res) => {
  const result = await matchService.findPerfectMatches(req.user._id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = { getPerfectMatches };
