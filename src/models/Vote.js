import mongoose from 'mongoose';

const VoteSchema = new mongoose.Schema(
  {
    stateCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    selections: {
      type: Map,
      of: String, // position -> candidateId or "NONE"
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Vote || mongoose.model('Vote', VoteSchema);