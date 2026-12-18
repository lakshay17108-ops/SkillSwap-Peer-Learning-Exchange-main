const express = require('express');
const matchController = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/perfect', matchController.getPerfectMatches);

module.exports = router;
