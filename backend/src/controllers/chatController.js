import Chat from '../models/Chat.js';
import User from '../models/User.js';

export const getChats = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;

    const chats = await Chat.find({ participants: currentUserId })
      .populate('participants', 'username avatar status')
      .populate('groupAdmins', 'username')
      .sort({ updatedAt: -1 });

    res.status(200).json(chats);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching chats', error });
  }
};

export const createChat = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const { participantId, isGroup, chatName } = req.body;

    if (isGroup && !chatName) {
      res.status(400).json({ message: 'Group name is required' });
      return;
    }

    if (!isGroup && !participantId) {
      res.status(400).json({ message: 'Participant ID is required' });
      return;
    }

    if (!isGroup) {
      const existingChat = await Chat.findOne({
        type: '1:1',
        participants: { $all: [currentUserId, participantId] }
      });

      if (existingChat) {
        res.status(200).json(existingChat);
        return;
      }
    }

    const participants = isGroup 
      ? [currentUserId, ...(req.body.participants || [])]
      : [currentUserId, participantId];

    const newChat = new Chat({
      type: isGroup ? 'group' : '1:1',
      chatName: isGroup ? chatName : null,
      participants,
      groupAdmins: isGroup ? [currentUserId] : []
    });

    await newChat.save();

    const populatedChat = await newChat
      .populate('participants', 'username avatar status')
      .populate('groupAdmins', 'username');

    res.status(201).json(populatedChat);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating chat', error });
  }
};

export const uploadWallpaper = async (req, res) => {
  try {
    const { chatId } = req.params;
    const currentUserId = req.user?.userId;
    const file = req.file;

    if (!chatId || !file) {
      res.status(400).json({ message: 'Missing chatId or file' });
      return;
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      res.status(404).json({ message: 'Chat not found' });
      return;
    }

    // Upload to Cloudinary
    const b64 = Buffer.from(file.buffer).toString('base64');
    const dataURI = 'data:' + file.mimetype + ';base64,' + b64;

    const { v2: cloudinary } = await import('cloudinary');
    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'chat_wallpapers',
      resource_type: 'auto'
    });

    chat.wallpaper = {
      url: result.secure_url,
      uploadedAt: new Date(),
      uploadedBy: currentUserId
    };

    await chat.save();

    res.status(200).json({
      message: 'Wallpaper uploaded successfully',
      wallpaper: chat.wallpaper
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error uploading wallpaper', error });
  }
};

export const removeWallpaper = async (req, res) => {
  try {
    const { chatId } = req.params;
    const chat = await Chat.findById(chatId);

    if (!chat) {
      res.status(404).json({ message: 'Chat not found' });
      return;
    }

    chat.wallpaper = { url: null, uploadedAt: null, uploadedBy: null };
    await chat.save();

    res.status(200).json({ message: 'Wallpaper removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error removing wallpaper', error });
  }
};

export const addMemberToGroup = async (req, res) => {
  try {
    const { chatId, memberId } = req.body;
    const chat = await Chat.findByIdAndUpdate(
      chatId,
      { $addToSet: { participants: memberId } },
      { new: true }
    ).populate('participants', 'username avatar status');

    res.status(200).json(chat);
  } catch (error) {
    res.status(500).json({ message: 'Server error adding member', error });
  }
};

export const removeMemberFromGroup = async (req, res) => {
  try {
    const { chatId, memberId } = req.body;
    const chat = await Chat.findByIdAndUpdate(
      chatId,
      { $pull: { participants: memberId, groupAdmins: memberId } },
      { new: true }
    ).populate('participants', 'username avatar status');

    res.status(200).json(chat);
  } catch (error) {
    res.status(500).json({ message: 'Server error removing member', error });
  }
};
