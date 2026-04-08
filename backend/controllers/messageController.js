import Message from '../models/Message.js';

export const sendMessage = async (req, res) => {
  try {
    const { bookingId, itemId, receiverId, message: messageText } = req.body;
    const senderId = req.userId;

    const message = new Message({
      booking: bookingId,
      item: itemId,
      sender: senderId,
      receiver: receiverId,
      message: messageText
    });

    await message.save();
    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');

    // Emit via Socket.io (will be handled by io instance)
    res.status(201).json({
      message: 'Message sent',
      data: message
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message', message: error.message });
  }
};

export const getConversation = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const messages = await Message.find({ booking: bookingId })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversation', message: error.message });
  }
};

export const getConversations = async (req, res) => {
  try {
    const userId = req.userId;
    // Get unique conversations for this user
    const conversations = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    })
      .distinct('booking');

    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversations', message: error.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const userId = req.userId;

    await Message.updateMany(
      { booking: bookingId, receiver: userId, isRead: false },
      { isRead: true }
    );

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark as read', message: error.message });
  }
};
