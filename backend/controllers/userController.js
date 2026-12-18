const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/userService');

const getMe = asyncHandler(async (req, res) => {
  const result = await userService.getMyProfile(req.user._id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateMyProfile(req.user._id, req.body);
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});

const searchUsers = asyncHandler(async (req, res) => {
  const { q, offered, wanted, category, page, limit } = req.query;
  const result = await userService.searchUsers({
    q,
    offered,
    wanted,
    category,
    currentUserId: req.user._id,
    page,
    limit,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const result = await userService.getUserProfileById(req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = { getMe, updateMe, searchUsers, getUserById };
