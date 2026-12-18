const express = require('express');
const skillController = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', skillController.getSkills);
router.post('/', protect, skillController.createSkill);

module.exports = router;
