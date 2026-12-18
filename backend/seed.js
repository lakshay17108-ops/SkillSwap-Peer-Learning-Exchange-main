const mongoose = require('mongoose');
const env = require('./config/env');
const User = require('./models/User');
const Skill = require('./models/Skill');
const SwapRequest = require('./models/SwapRequest');
const Feedback = require('./models/Feedback');
const { recalculateUserRating } = require('./services/feedbackService');

const SEED_SKILLS = [
  { name: 'Python', category: 'Development', description: 'Scripting, backend APIs, and problem solving.' },
  { name: 'React', category: 'Development', description: 'Component architecture, hooks, and modern web UI.' },
  { name: 'TypeScript', category: 'Development', description: 'Static typing for scalable JavaScript apps.' },
  { name: 'Figma', category: 'UI/UX Design', description: 'Interface systems, wireframing, and prototyping.' },
  { name: 'Typography', category: 'UI/UX Design', description: 'Editorial grid layouts and typographic hierarchy.' },
  { name: 'Portrait Photography', category: 'Photography', description: 'Natural light composition and framing.' },
  { name: 'Lightroom Editing', category: 'Photography', description: 'Color grading and editorial photo workflows.' },
  { name: 'Premiere Pro', category: 'Video Editing', description: 'Narrative pacing, cuts, and sound design.' },
  { name: 'Motion Graphics', category: 'Video Editing', description: 'Clean title sequences and visual storytelling.' },
  { name: 'Public Speaking', category: 'Public Speaking', description: 'Structuring talks, stage presence, and clarity.' },
  { name: 'Debate & Rhetoric', category: 'Public Speaking', description: 'Persuasive argumentation and Q&A handling.' },
  { name: 'SQL & Data Analysis', category: 'Data Science', description: 'Exploratory analysis and relational queries.' },
  { name: 'Machine Learning Basics', category: 'Data Science', description: 'Supervised models and evaluation metrics.' },
  { name: 'Content Strategy', category: 'Marketing', description: 'Editorial calendars and audience research.' },
  { name: 'SEO Fundamentals', category: 'Marketing', description: 'Organic search architecture and copywriting.' },
  { name: 'Acoustic Guitar', category: 'Music', description: 'Chord voicings, fingerpicking, and songwriting.' },
  { name: 'Music Production', category: 'Music', description: 'Arrangement, mixing, and DAW basics.' },
];

const SEED_USERS = [
  {
    name: 'Admin Curator',
    email: 'admin@skillswap.edu',
    password: 'AdminPassword123!',
    role: 'admin',
    bio: 'Community steward keeping SkillSwap helpful, respectful, and accurate.',
    college: 'SkillSwap Commons',
    location: 'Bengaluru',
    skillsOffered: ['Community Moderation', 'Public Speaking'],
    skillsWanted: ['Typography'],
    availability: 'Weekdays 18:00 - 20:00',
  },
  {
    name: 'Rahul Verma',
    email: 'rahul@skillswap.edu',
    password: 'StudentPassword123!',
    role: 'student',
    bio: 'CS junior building backend tools in Python and exploring thoughtful frontend craft.',
    college: 'IIIT Hyderabad',
    location: 'Hyderabad',
    skillsOffered: ['Python', 'SQL & Data Analysis'],
    skillsWanted: ['React', 'Figma'],
    availability: 'Weekends & Tuesday Evenings',
  },
  {
    name: 'Priya Nair',
    email: 'priya@skillswap.edu',
    password: 'StudentPassword123!',
    role: 'student',
    bio: 'Design-minded frontend developer passionate about accessible interfaces and clean systems.',
    college: 'NIT Surathkal',
    location: 'Bengaluru',
    skillsOffered: ['React', 'Figma', 'Typography'],
    skillsWanted: ['Python', 'Public Speaking'],
    availability: 'Weekends 10:00 - 16:00',
  },
  {
    name: 'Aarav Mehta',
    email: 'aarav@skillswap.edu',
    password: 'StudentPassword123!',
    role: 'student',
    bio: 'Visual communications student documenting campus life and editing short documentaries.',
    college: 'NID Ahmedabad',
    location: 'Ahmedabad',
    skillsOffered: ['Portrait Photography', 'Premiere Pro', 'Lightroom Editing'],
    skillsWanted: ['React', 'Content Strategy'],
    availability: 'Mon / Wed / Fri Evenings',
  },
  {
    name: 'Meera Iyer',
    email: 'meera@skillswap.edu',
    password: 'StudentPassword123!',
    role: 'student',
    bio: 'Statistics major who loves explaining data clearly and plays acoustic fingerstyle guitar.',
    college: 'IIT Madras',
    location: 'Chennai',
    skillsOffered: ['SQL & Data Analysis', 'Machine Learning Basics', 'Acoustic Guitar'],
    skillsWanted: ['Portrait Photography', 'Premiere Pro'],
    availability: 'Saturdays & Sundays',
  },
  {
    name: 'Kabir Sen',
    email: 'kabir@skillswap.edu',
    password: 'StudentPassword123!',
    role: 'student',
    bio: 'Debate society captain helping peers sharpen presentations and editorial storytelling.',
    college: 'Ashoka University',
    location: 'Sonipat',
    skillsOffered: ['Public Speaking', 'Debate & Rhetoric', 'Content Strategy'],
    skillsWanted: ['Acoustic Guitar', 'Figma'],
    availability: 'Evenings after 19:00',
  },
  {
    name: 'Sana Khan',
    email: 'sana@skillswap.edu',
    password: 'StudentPassword123!',
    role: 'student',
    bio: 'Product design undergrad curious about music production and organic growth writing.',
    college: 'IIT Bombay',
    location: 'Mumbai',
    skillsOffered: ['Figma', 'SEO Fundamentals'],
    skillsWanted: ['Music Production', 'Python'],
    availability: 'Flexible Weekends',
  },
  {
    name: 'Rohan Das',
    email: 'rohan@skillswap.edu',
    password: 'StudentPassword123!',
    role: 'student',
    bio: 'Indie bedroom producer learning web development to showcase student audio projects.',
    college: 'Jadavpur University',
    location: 'Kolkata',
    skillsOffered: ['Music Production', 'Motion Graphics'],
    skillsWanted: ['SEO Fundamentals', 'TypeScript'],
    availability: 'Tue / Thu / Sun',
  },
];

async function runSeed() {
  try {
    await mongoose.connect(env.mongoUri);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      User.deleteMany({}),
      Skill.deleteMany({}),
      SwapRequest.deleteMany({}),
      Feedback.deleteMany({}),
    ]);

    await Skill.insertMany(SEED_SKILLS);
    console.log(`Seeded ${SEED_SKILLS.length} skills.`);

    const createdUsers = {};
    for (const userData of SEED_USERS) {
      const user = await User.create(userData);
      createdUsers[user.email] = user;
    }
    console.log(`Seeded ${SEED_USERS.length} users.`);

    const rahul = createdUsers['rahul@skillswap.edu'];
    const priya = createdUsers['priya@skillswap.edu'];
    const aarav = createdUsers['aarav@skillswap.edu'];
    const meera = createdUsers['meera@skillswap.edu'];
    const kabir = createdUsers['kabir@skillswap.edu'];

    const completedSwap = await SwapRequest.create({
      sender: aarav._id,
      receiver: meera._id,
      skillsOfferedBySender: ['Portrait Photography'],
      skillsOfferedByReceiver: ['SQL & Data Analysis'],
      message: 'Would love to trade two 1-hour sessions on campus composition for SQL query practice!',
      status: 'Completed',
      completedBy: [aarav._id, meera._id],
    });

    await SwapRequest.create({
      sender: priya._id,
      receiver: kabir._id,
      skillsOfferedBySender: ['Figma'],
      skillsOfferedByReceiver: ['Public Speaking'],
      message: 'Happy to review your portfolio wireframes in exchange for presentation coaching.',
      status: 'Accepted',
    });

    await SwapRequest.create({
      sender: rahul._id,
      receiver: priya._id,
      skillsOfferedBySender: ['Python'],
      skillsOfferedByReceiver: ['React'],
      message: 'Saw we are a mutual match! Want to swap weekly Python & React walkthroughs?',
      status: 'Pending',
    });

    await Feedback.create([
      {
        reviewer: aarav._id,
        reviewedUser: meera._id,
        swapRequest: completedSwap._id,
        rating: 5,
        comment: 'Meera explained SQL joins and window functions with remarkable clarity and patience.',
      },
      {
        reviewer: meera._id,
        reviewedUser: aarav._id,
        swapRequest: completedSwap._id,
        rating: 5,
        comment: 'Aarav taught practical framing and natural lighting techniques I could apply right away.',
      },
    ]);

    await Promise.all([
      recalculateUserRating(meera._id),
      recalculateUserRating(aarav._id),
    ]);

    console.log('Seeded sample swap requests and feedback.');
    console.log('\nDemo Accounts:');
    console.log('  Admin:  admin@skillswap.edu  / AdminPassword123!');
    console.log('  Rahul:  rahul@skillswap.edu  / StudentPassword123!');
    console.log('  Priya:  priya@skillswap.edu  / StudentPassword123!');
    console.log('  Meera:  meera@skillswap.edu  / StudentPassword123!');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

runSeed();
