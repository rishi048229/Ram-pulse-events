const formatTime = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export function mapMessageFromApi(msg, vendorUserId) {
  return {
    id: msg.id,
    sender: msg.sender_id === vendorUserId ? 'vendor' : 'customer',
    text: msg.message_text,
    time: formatTime(msg.sent_at),
    sentAt: msg.sent_at,
  };
}

export function mapConversationFromApi(conv, vendorUserId, messages = []) {
  return {
    id: conv.partner_id,
    partnerUserId: conv.partner_id,
    customerName: conv.partner_name || 'Customer',
    customerAvatar: '',
    eventType: conv.event_type || 'Event',
    lastMessage: conv.last_message || '',
    timestamp: conv.last_message_at,
    unread: conv.unread_count || 0,
    messages: messages.map((m) => mapMessageFromApi(m, vendorUserId)),
  };
}

export function mapConversationsFromApi(conversations = [], vendorUserId) {
  return conversations.map((c) => mapConversationFromApi(c, vendorUserId, c.messages || []));
}
