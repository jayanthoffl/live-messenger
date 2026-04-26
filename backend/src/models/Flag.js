import mongoose from 'mongoose';

const FlagSchema = new mongoose.Schema({
  messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', required: true },
  flaggedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Flag', FlagSchema);
