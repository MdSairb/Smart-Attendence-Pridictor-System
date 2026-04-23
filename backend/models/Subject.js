const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
    },
    code: {
      type: String,
      trim: true,
    },
    totalClasses: {
      type: Number,
      required: [true, 'Total classes is required'],
      min: 0,
      default: 0,
    },
    attendedClasses: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    minRequired: {
      type: Number,
      default: 75,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: attendance percentage
subjectSchema.virtual('attendancePercentage').get(function () {
  if (this.totalClasses === 0) return 0;
  return parseFloat(((this.attendedClasses / this.totalClasses) * 100).toFixed(2));
});

// Virtual: status
subjectSchema.virtual('status').get(function () {
  const pct = this.attendancePercentage;
  const min = this.minRequired;
  if (pct >= min) return 'safe';
  if (pct >= min - 10) return 'risk';
  return 'critical';
});

// Virtual: classes needed to reach minimum
subjectSchema.virtual('classesNeeded').get(function () {
  const pct = this.attendancePercentage;
  if (pct >= this.minRequired) return 0;
  let needed = 0;
  let attended = this.attendedClasses;
  let total = this.totalClasses;
  while (((attended + needed) / (total + needed)) * 100 < this.minRequired) {
    needed++;
  }
  return needed;
});

// Virtual: classes can bunk
subjectSchema.virtual('canBunk').get(function () {
  let safe = 0;
  const attended = this.attendedClasses;
  const total = this.totalClasses;
  const min = this.minRequired;
  while (((attended) / (total + safe + 1)) * 100 >= min) {
    safe++;
  }
  return safe;
});

module.exports = mongoose.model('Subject', subjectSchema);
