const mongoose = require('mongoose');
const { cleanSkillList } = require('../utils/normalizeSkills');

const swapRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skillsOfferedBySender: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one skill offered by sender is required',
      },
    },
    skillsOfferedByReceiver: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one skill requested from receiver is required',
      },
    },
    exchangeSignature: {
      type: String,
      required: true,
      index: true,
    },
    message: {
      type: String,
      default: '',
      trim: true,
      maxlength: [600, 'Message cannot exceed 600 characters'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    completedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.exchangeSignature;
        delete ret.__v;
        return ret;
      },
    },
  }
);

swapRequestSchema.pre('validate', function () {
  this.skillsOfferedBySender = cleanSkillList(this.skillsOfferedBySender);
  this.skillsOfferedByReceiver = cleanSkillList(this.skillsOfferedByReceiver);

  const senderPart = [...this.skillsOfferedBySender]
    .map((s) => s.toLowerCase())
    .sort()
    .join(',');
  const receiverPart = [...this.skillsOfferedByReceiver]
    .map((s) => s.toLowerCase())
    .sort()
    .join(',');
  this.exchangeSignature = `${senderPart}::${receiverPart}`;
});

swapRequestSchema.index(
  { sender: 1, receiver: 1, exchangeSignature: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Pending' },
  }
);

module.exports = mongoose.model('SwapRequest', swapRequestSchema);
