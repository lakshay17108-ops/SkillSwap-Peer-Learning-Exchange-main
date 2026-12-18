const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/adminService');

const listUsers = asyncHandler(async (req, res) => {
  const { q, role, page, limit } = req.query;
  const result = await adminService.getAllUsers({ q, role, page, limit });
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getAdminStats();
  res.status(200).json({
    success: true,
    data: stats,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const result = await adminService.removeUser(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    message: 'User removed successfully',
    data: result,
  });
});

module.exports = { listUsers, getStats, deleteUser };
