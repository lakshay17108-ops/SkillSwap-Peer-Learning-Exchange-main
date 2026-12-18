const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [80, 'Skill name cannot exceed 80 characters'],
    },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      trim: true,
      enum: [
        'Development',
        'UI/UX Design',
        'Photography',
        'Video Editing',
        'Public Speaking',
        'Data Science',
        'Marketing',
        'Music',
        'Languages',
        'Other',
      ],
      default: 'Other',
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.normalizedName;
        delete ret.__v;
        return ret;
      },
    },
  }
);

skillSchema.pre('validate', function () {
  if (this.name) {
    this.name = this.name.trim().replace(/\s+/g, ' ');
    this.normalizedName = this.name.toLowerCase();
  }
});

module.exports = mongoose.model('Skill', skillSchema);
