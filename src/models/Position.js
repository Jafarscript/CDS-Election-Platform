import mongoose from 'mongoose';

const PositionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    minPercentage: {
      type: Number,
      required: true,
      default: 50,
      min: 1,
      max: 100,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Position || mongoose.model('Position', PositionSchema);