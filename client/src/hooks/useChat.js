import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../lib/axios';

export function useChat(socket, room, currentUser) {
  const [messages,  setMessages]  = useState([]);
  const [typingUsers, setTyping]  = useState([]);
  const bottomRef = useRef(null);

  // Load history
  useEffect(() => {
    if (!room) return;
    api.get(`/messages/${room}`).then(r => setMessages(r.data));
  }, [room]);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;
    socket.emit('join_room', room);

    socket.on('new_message', (msg) => {
      // Only append if the message belongs to the currently active room
      if (msg.room === room) {
        setMessages(prev => [...prev, msg]);
      }
    });

    socket.on('user_typing', ({ username }) => {
      setTyping(prev => prev.includes(username) ? prev : [...prev, username]);
    });

    socket.on('user_stop_typing', ({ username }) => {
      setTyping(prev => prev.filter(u => u !== username));
    });

    return () => {
      socket.off('new_message');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [socket, room]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback((content, type = 'text') => {
    if (!content.trim() || !socket) return;
    socket.emit('send_message', { room, content, type });
  }, [socket, room]);

  const emitTyping     = () => socket?.emit('typing',      { room });
  const emitStopTyping = () => socket?.emit('stop_typing', { room });

  return { messages, typingUsers, sendMessage, emitTyping, emitStopTyping, bottomRef };
}