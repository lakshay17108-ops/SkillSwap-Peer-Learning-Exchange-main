const cleanSkillList = (skills = []) => {
  if (!Array.isArray(skills)) return [];
  const seen = new Set();
  const cleaned = [];

  for (const raw of skills) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim().replace(/\s+/g, ' ');
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(trimmed);
    }
  }

  return cleaned;
};

const normalizeSkillKeys = (skills = []) => {
  return cleanSkillList(skills).map((s) => s.toLowerCase());
};

module.exports = {
  cleanSkillList,
  normalizeSkillKeys,
};
