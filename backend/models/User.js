const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { cleanSkillList, normalizeSkillKeys } = require('../utils/normalizeSkills');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    bio: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    avatar: {
      type: String,
      default: '',
      trim: true,
    },
    college: {
      type: String,
      default: '',
      trim: true,
      maxlength: [150, 'College name cannot exceed 150 characters'],
    },
    location: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    skillsOffered: {
      type: [String],
      default: [],
    },
    skillsWanted: {
      type: [String],
      default: [],
    },
    skillsOfferedNormalized: {
      type: [String],
      default: [],
      index: true,
    },
    skillsWantedNormalized: {
      type: [String],
      default: [],
      index: true,
    },
    availability: {
      type: String,
      default: 'Weekends & Evenings',
      trim: true,
      maxlength: [150, 'Availability cannot exceed 150 characters'],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        delete ret.refreshTokenHash;
        delete ret.skillsOfferedNormalized;
        delete ret.skillsWantedNormalized;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.index({ name: 'text', bio: 'text', college: 'text' });

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  if (this.isModified('skillsOffered')) {
    this.skillsOffered = cleanSkillList(this.skillsOffered);
    this.skillsOfferedNormalized = normalizeSkillKeys(this.skillsOffered);
  }
  if (this.isModified('skillsWanted')) {
    this.skillsWanted = cleanSkillList(this.skillsWanted);
    this.skillsWantedNormalized = normalizeSkillKeys(this.skillsWanted);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
