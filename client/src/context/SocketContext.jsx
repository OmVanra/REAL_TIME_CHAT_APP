import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export function SocketProvider({ children }) {
  const { user }     = useAuth();
  const socketRef    = useRef(null);
  const [online, setOnline] = useState([]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('token');
    socketRef.current = io('http://localhost:5000', { auth: { token } });
    socketRef.current.on('online_users', setOnline);
    return () => socketRef.current?.disconnect();
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, online }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);