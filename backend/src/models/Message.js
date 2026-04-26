import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, default: '' },
  mediaUrl: { type: String },
  mediaType: { type: String, enum: ['image', 'video', 'document', 'audio'] },
  mediaName: { type: String },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: { createdAt: 'timestamp', updatedAt: false } });

export default mongoose.model('Message', MessageSchema);
