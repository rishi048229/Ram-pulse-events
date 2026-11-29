import MessageService from '../services/messageService.js';

export const getConversations = async (req, res, next) => {
  try {
    const conversations = await MessageService.getConversations(req.user.id, req.user.role);
    res.status(200).json({ conversations });
  } catch (error) {
    next(error);
  }
};

export const getThread = async (req, res, next) => {
  try {
    const messages = await MessageService.getThread(req.user.id, req.params.partnerId);
    res.status(200).json({ messages });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { receiver_id, booking_id, message_text } = req.body;
    const message = await MessageService.sendMessage(req.user.id, {
      receiver_id,
      booking_id,
      message_text,
    });
    res.status(201).json({ message: 'Message sent.', data: message });
  } catch (error) {
    next(error);
  }
};

export const markRead = async (req, res, next) => {
  try {
    await MessageService.getThread(req.user.id, req.params.partnerId);
    res.status(200).json({ message: 'Marked as read.' });
  } catch (error) {
    next(error);
  }
};
