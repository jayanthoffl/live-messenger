import mongoose from 'mongoose';

const ChatSchema = new mongoose.Schema({
  type: { type: String, enum: ['1:1', 'group'], required: true },
  chatName: { type: String, trim: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  groupAdmins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  wallpaper: { 
    url: { type: String, default: null },
    uploadedAt: { type: Date, default: null },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  }
}, { timestamps: true });

export default mongoose.model('Chat', ChatSchema);
