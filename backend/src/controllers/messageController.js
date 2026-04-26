import Message from '../models/Message.js';
import Chat from '../models/Chat.js';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      res.status(404).json({ message: 'Chat not found' });
      return;
    }

    const messages = await Message.find({ chatId })
      .populate('senderId', 'username avatar')
      .sort({ timestamp: 1 });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching messages', error });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { content, chatId } = req.body;
    const currentUserId = req.user?.userId;

    if (!currentUserId || !content || !chatId) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    const newMessage = new Message({
      chatId,
      senderId: currentUserId,
      content,
      status: 'sent'
    });

    await newMessage.save();
    await Chat.findByIdAndUpdate(chatId, { updatedAt: new Date() });

    const populatedMessage = await newMessage.populate('senderId', 'username avatar');

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: 'Server error sending message', error });
  }
};

export const sendMediaMessage = async (req, res) => {
  try {
    const { chatId, content = '' } = req.body;
    const currentUserId = req.user?.userId;
    const file = req.file;

    if (!currentUserId || !chatId || !file) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    // Upload to Cloudinary
    const b64 = Buffer.from(file.buffer).toString('base64');
    const dataURI = 'data:' + file.mimetype + ';base64,' + b64;

    let resourceType = 'auto';
    let mediaType = 'document';

    if (file.mimetype.startsWith('image/')) {
      mediaType = 'image';
    } else if (file.mimetype.startsWith('video/')) {
      mediaType = 'video';
      resourceType = 'video';
    } else if (file.mimetype.startsWith('audio/')) {
      mediaType = 'audio';
    }

    const result = await cloudinary.uploader.upload(dataURI, { resource_type: resourceType });

    const newMessage = new Message({
      chatId,
      senderId: currentUserId,
      content,
      mediaUrl: result.secure_url,
      mediaType,
      mediaName: file.originalname,
      status: 'sent'
    });

    await newMessage.save();
    await Chat.findByIdAndUpdate(chatId, { updatedAt: new Date() });

    const populatedMessage = await newMessage.populate('senderId', 'username avatar');

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: 'Server error sending media', error });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const currentUserId = req.user?.userId;

    const message = await Message.findById(messageId).populate('chatId');

    if (!message) {
      res.status(404).json({ message: 'Message not found' });
      return;
    }

    const chat = message.chatId;

    const isSender = message.senderId.toString() === currentUserId;
    const isAdmin = chat.type === 'group' && chat.groupAdmins.some(admin => admin.toString() === currentUserId);

    if (!isSender && !isAdmin) {
      res.status(403).json({ message: 'Not authorized to delete this message' });
      return;
    }

    message.isDeleted = true;
    message.content = "This message was deleted";
    message.mediaUrl = undefined;

    await message.save();

    res.status(200).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting message', error });
  }
};

export const flagMessage = async (req, res) => {
  try {
    const { messageId, reason } = req.body;
    const currentUserId = req.user?.userId;

    if (!messageId || !reason) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    // Log the flag (in production, save to database)
    console.log(`Message ${messageId} flagged by ${currentUserId}: ${reason}`);

    res.status(200).json({ message: 'Message flagged successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error flagging message', error });
  }
};
