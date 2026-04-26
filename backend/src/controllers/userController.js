import User from '../models/User.js';

export const searchUsers = async (req, res) => {
  try {
    const { search } = req.query;
    const currentUserId = req.user?.userId;

    if (!search || search.trim() === '') {
      res.status(200).json([]);
      return;
    }

    const users = await User.find({
      $or: [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ],
      _id: { $ne: currentUserId }
    }).select('username email avatar status').limit(10);

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error searching users', error });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile', error });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const currentUserId = req.user?.userId;

    const validStatuses = ['online', 'offline', 'away', 'busy'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ message: 'Invalid status' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      currentUserId,
      { status },
      { new: true }
    );

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating status', error });
  }
};
