import { useEffect, useState }  from 'react';
import { useAuth }              from './context/AuthContext';
import { useSocket }            from './context/SocketContext';
import AuthForm                 from './components/AuthForm';
import ChatWindow               from './components/ChatWindow';
import api                      from './lib/axios';

export default function App() {
  const { user, loading, logout } = useAuth();
  const { socket, online }        = useSocket();
  const [allUsers, setAllUsers]   = useState([]);

  useEffect(() => {
    if (!user) return;
    api.get('/auth/users').then(r => setAllUsers(r.data));
  }, [user]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent" />
    </div>
  );

  if (!user) return <AuthForm />;

  return (
    <ChatWindow
      socket={socket}
      currentUser={user}
      online={online}
      allUsers={allUsers}
      onLogout={logout}
    />
  );
}