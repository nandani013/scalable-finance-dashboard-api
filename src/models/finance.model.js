const mongoose = require('mongoose');

const financeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Performance Indexes
financeSchema.index({ userId: 1, date: -1 });
financeSchema.index({ userId: 1, type: 1, category: 1 });

const Finance = mongoose.model('Finance', financeSchema);

module.exports = Finance;
