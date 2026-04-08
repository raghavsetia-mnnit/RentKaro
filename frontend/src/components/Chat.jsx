import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

export const Chat = ({ bookingId, receiverId, itemTitle }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Connect to Socket.io server
    const newSocket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
    setSocket(newSocket);

    // Join chat room for this booking
    newSocket.emit('join-chat', bookingId);

    // Listen for incoming messages
    newSocket.on('receive-message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [bookingId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    // Emit message via Socket.io
    socket.emit('send-message', {
      bookingId,
      message: newMessage
    });

    // Add to local state
    setMessages((prev) => [
      ...prev,
      {
        sender: user.id,
        message: newMessage,
        timestamp: new Date()
      }
    ]);

    setNewMessage('');
  };

  return (
    <div className='flex flex-col h-full bg-white rounded-lg shadow-md'>
      {/* Chat Header */}
      <div className='bg-blue-50 p-4 border-b border-gray-200'>
        <h3 className='font-semibold text-gray-900'>{itemTitle}</h3>
        <p className='text-sm text-gray-600'>Chat with rental owner/renter</p>
      </div>

      {/* Messages Container */}
      <div className='flex-1 overflow-y-auto p-4 space-y-3'>
        {messages.length === 0 ? (
          <p className='text-center text-gray-500 py-8'>No messages yet. Start the conversation!</p>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === user.id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.sender === user.id
                    ? 'bg-blue-500 text-white rounded-br-none'
                    : 'bg-gray-200 text-gray-900 rounded-bl-none'
                }`}
              >
                <p>{msg.message}</p>
                <p className='text-xs mt-1 opacity-70'>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className='border-t border-gray-200 p-4 bg-gray-50'>
        <div className='flex gap-2'>
          <input
            type='text'
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder='Type your message...'
            className='input-field flex-1'
          />
          <button type='submit' className='btn-primary'>
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
