const Skill = require('../models/Skill');
const AppError = require('../utils/AppError');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listSkills = async ({ category, q } = {}) => {
  const filter = {};
  if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
    filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
  }
  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
  }

  return Skill.find(filter).sort({ category: 1, name: 1 });
};

const createSkill = async ({ name, category, description = '' }) => {
  if (!name || !name.trim()) {
    throw new AppError('Skill name is required', 400);
  }
  const normalizedName = name.trim().replace(/\s+/g, ' ').toLowerCase();
  const existing = await Skill.findOne({ normalizedName });
  if (existing) {
    throw new AppError('This skill already exists in the catalog', 409);
  }

  const skill = await Skill.create({
    name: name.trim(),
    category: category || 'Other',
    description: description.trim(),
  });

  return skill;
};

module.exports = {
  listSkills,
  createSkill,
};
