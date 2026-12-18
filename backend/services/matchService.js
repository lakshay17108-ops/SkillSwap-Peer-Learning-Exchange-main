const User = require('../models/User');
const AppError = require('../utils/AppError');

const findPerfectMatches = async (currentUserId) => {
  const currentUser = await User.findById(currentUserId);
  if (!currentUser) {
    throw new AppError('User not found', 404);
  }

  const myOffered = currentUser.skillsOfferedNormalized || [];
  const myWanted = currentUser.skillsWantedNormalized || [];

  if (myOffered.length === 0 || myWanted.length === 0) {
    return {
      matches: [],
      missingSkills: {
        needsOffered: myOffered.length === 0,
        needsWanted: myWanted.length === 0,
      },
    };
  }

  // MongoDB array intersection query:
  // 1. Current user's wanted skills overlap with another user's offered skills
  // 2. Current user's offered skills overlap with another user's wanted skills
  // 3. Exclude the current user
  const candidates = await User.find({
    _id: { $ne: currentUser._id },
    skillsOfferedNormalized: { $in: myWanted },
    skillsWantedNormalized: { $in: myOffered },
  }).sort({ averageRating: -1, updatedAt: -1 });

  const myWantedSet = new Set(myWanted);

  const matches = candidates.map((candidate) => {
    const candidateWantedSet = new Set(candidate.skillsWantedNormalized || []);
    const theyCanTeachYou = (candidate.skillsOffered || []).filter((skill) =>
      myWantedSet.has(skill.toLowerCase())
    );
    const theyWantFromYou = (currentUser.skillsOffered || []).filter((skill) =>
      candidateWantedSet.has(skill.toLowerCase())
    );

    const teachLabel = theyCanTeachYou.join(', ');
    const learnLabel = theyWantFromYou.join(', ');

    return {
      user: candidate.toJSON(),
      theyCanTeachYou,
      theyWantFromYou,
      overlapScore: theyCanTeachYou.length + theyWantFromYou.length,
      explanation: `${candidate.name} can teach you ${teachLabel} and wants to learn ${learnLabel} from you.`,
    };
  });

  matches.sort((a, b) => b.overlapScore - a.overlapScore);

  return {
    matches,
    missingSkills: {
      needsOffered: false,
      needsWanted: false,
    },
  };
};

module.exports = { findPerfectMatches };
