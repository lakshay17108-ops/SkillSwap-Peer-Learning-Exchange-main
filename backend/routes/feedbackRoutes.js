const express = require('express');
const feedbackController = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', feedbackController.submitFeedback);
router.get('/user/:id', validateObjectId('id'), feedbackController.getFeedbackByUser);

module.exports = router;
