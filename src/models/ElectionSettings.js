import mongoose from 'mongoose';

const ElectionSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'main',
    },
    isOpen: {
      type: Boolean,
      default: false,
    },
    allowedBatches: {
      type: [String],
      default: [],
    },
    electionTitle: {
      type: String,
      default: 'CDS Executive Election',
    },
    electionYear: {
      type: String,
      default: new Date().getFullYear().toString(),
    },
    startedAt: Date,
    endedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.models.ElectionSettings ||
  mongoose.model('ElectionSettings', ElectionSettingsSchema);