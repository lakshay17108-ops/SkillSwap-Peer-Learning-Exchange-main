const express = require('express');
const swapController = require('../controllers/swapController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', swapController.createSwap);
router.get('/incoming', swapController.getIncoming);
router.get('/outgoing', swapController.getOutgoing);
router.patch('/:id/accept', validateObjectId('id'), swapController.acceptSwap);
router.patch('/:id/reject', validateObjectId('id'), swapController.rejectSwap);
router.patch('/:id/complete', validateObjectId('id'), swapController.completeSwap);
router.patch('/:id/cancel', validateObjectId('id'), swapController.cancelSwap);

module.exports = router;
