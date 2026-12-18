const asyncHandler = require('../utils/asyncHandler');
const skillService = require('../services/skillService');

const getSkills = asyncHandler(async (req, res) => {
  const { category, q } = req.query;
  const skills = await skillService.listSkills({ category, q });
  res.status(200).json({
    success: true,
    data: { skills },
  });
});

const createSkill = asyncHandler(async (req, res) => {
  const skill = await skillService.createSkill(req.body);
  res.status(201).json({
    success: true,
    message: 'Skill added to catalog',
    data: { skill },
  });
});

module.exports = { getSkills, createSkill };
