import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { MessageCircle, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export function Chat() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { currentUser, conversations, sendMessage } = useApp();
  const [selectedConversation, setSelectedConversation] = useState(conversationId || conversations[0]?._id);
  const [messageText, setMessageText] = useState('');

  React.useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const activeConversation = conversations.find(c => c._id === selectedConversation);

  const mockMessages = [
    {
      _id: 'msg_1',
      senderId: activeConversation?.participants[1]._id || '',
      text: 'Hi! Is the drill still available for April 10-12?',
      timestamp: '2026-04-07T10:30:00Z',
    },
    {
      _id: 'msg_2',
      senderId: currentUser._id,
      text: 'Yes, it is! Would you like to book it?',
      timestamp: '2026-04-07T10:45:00Z',
    },
    {
      _id: 'msg_3',
      senderId: activeConversation?.participants[1]._id || '',
      text: "Perfect! I'll send a booking request now.",
      timestamp: '2026-04-07T10:50:00Z',
    },
  ];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConversation) return;

    await sendMessage({
      receiverId: activeConversation.participants[1]._id,
      itemId: activeConversation.item._id,
      text: messageText,
    });

    setMessageText('');
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      <div className="w-full md:w-80 border-r border-border flex flex-col bg-card">
        <div className="p-4 border-b border-border">
          <h2>Messages</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="text-center py-12 px-4">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No conversations yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {conversations.map(conv => {
                const otherUser = conv.participants.find(p => p._id !== currentUser._id);
                return (
                  <button
                    key={conv._id}
                    onClick={() => setSelectedConversation(conv._id)}
                    className={`w-full p-4 text-left hover:bg-accent transition-colors ${
                      selectedConversation === conv._id ? 'bg-accent' : ''
                    }`}
                  >
                    <div className="flex gap-3">
                      <img
                        src={otherUser?.avatar}
                        alt={otherUser?.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="truncate">{otherUser?.name}</div>
                          {conv.unreadCount > 0 && (
                            <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground truncate mb-1">
                          {conv.item.title}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {conv.lastMessage.text}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-background">
        {activeConversation ? (
          <>
            <div className="p-4 border-b border-border bg-card">
              <div className="flex items-center gap-3">
                <img
                  src={activeConversation.item.images[0]}
                  alt={activeConversation.item.title}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <div className="mb-1">{activeConversation.item.title}</div>
                  <div className="text-sm text-muted-foreground">
                    with {activeConversation.participants.find(p => p._id !== currentUser._id)?.name}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {mockMessages.map(msg => {
                const isOwn = msg.senderId === currentUser._id;
                const sender = isOwn ? currentUser : activeConversation.participants.find(p => p._id !== currentUser._id);

                return (
                  <motion.div
                    key={msg._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                  >
                    <img
                      src={sender?.avatar}
                      alt={sender?.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className={`flex-1 max-w-md ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div
                        className={`px-4 py-2.5 rounded-2xl ${
                          isOwn
                            ? 'bg-primary text-primary-foreground rounded-br-sm'
                            : 'bg-muted rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 px-1">
                        {format(new Date(msg.timestamp), 'h:mm a')}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-border bg-card">
              <div className="flex gap-3">
                <Input
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={!messageText.trim()} className="gap-2">
                  <Send className="w-5 h-5" />
                  Send
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="mb-2">No conversation selected</h3>
              <p className="text-muted-foreground">Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
