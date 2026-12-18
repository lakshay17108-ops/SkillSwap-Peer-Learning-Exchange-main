const express = require('express');
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, requireRole('admin'));

router.get('/users', adminController.listUsers);
router.get('/stats', adminController.getStats);
router.delete('/users/:id', validateObjectId('id'), adminController.deleteUser);

module.exports = router;
