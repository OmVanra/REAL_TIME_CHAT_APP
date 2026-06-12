import { useState, useRef, useEffect } from 'react';
import { ScrollArea }        from '@/components/ui/scroll-area';
import { Button }            from '@/components/ui/button';
import { Input }             from '@/components/ui/input';
import { Separator }         from '@/components/ui/separator';
import MessageBubble         from './MessageBubble';
import TypingIndicator       from './TypingIndicator';
import EmojiPickerPanel      from './EmojiPickerPanel';
import UserList              from './UserList';
import { useChat }           from '../hooks/useChat';

const ROOMS = ['general', 'random', 'tech'];

export default function ChatWindow({ socket, currentUser, online, allUsers, onLogout }) {
  const [room,        setRoom]        = useState('general');
  const [input,       setInput]       = useState('');
  const [showEmoji,   setShowEmoji]   = useState(false);
  const typingTimer = useRef(null);

  const { messages, typingUsers, sendMessage, emitTyping, emitStopTyping, bottomRef } =
    useChat(socket, room, currentUser);

  // Typing throttle
  const handleInputChange = (e) => {
    setInput(e.target.value);
    emitTyping();
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(emitStopTyping, 1500);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput('');
    emitStopTyping();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar — user list */}
      <UserList users={allUsers} onlineIds={online} currentUser={currentUser} />

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              {ROOMS.map(r => (
                <button key={r} onClick={() => setRoom(r)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all
                    ${r === room
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-muted-foreground hover:bg-muted'}`}>
                  # {r}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Hi, <strong>{currentUser?.username}</strong>
            </span>
            <Button variant="outline" size="sm" onClick={onLogout}>Sign out</Button>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-1 max-w-3xl mx-auto">
            {messages.map((msg, i) => {
              const isOwn = msg.sender?._id === currentUser?.id ||
                            msg.sender?.toString() === currentUser?.id;
              const prevSender = messages[i - 1]?.sender?._id;
              const showAvatar = prevSender !== msg.sender?._id;
              return (
                <MessageBubble key={msg._id} message={msg}
                  isOwn={isOwn} showAvatar={showAvatar} />
              );
            })}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        {/* Typing + input */}
        <div className="relative border-t border-border">
          <TypingIndicator users={typingUsers.filter(u => u !== currentUser?.username)} />
          {showEmoji && (
            <EmojiPickerPanel
              onSelect={(emoji) => setInput(i => i + emoji)}
              onClose={() => setShowEmoji(false)} />
          )}
          <div className="flex items-center gap-3 px-4 py-3">
            <Button variant="ghost" size="icon" onClick={() => setShowEmoji(v => !v)}
              className="flex-shrink-0 text-muted-foreground hover:text-foreground">
              <span className="text-xl">😊</span>
            </Button>
            <Input
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={`Message #${room}`}
              className="flex-1 rounded-xl bg-muted border-0 focus-visible:ring-1"
            />
            <Button onClick={handleSend} disabled={!input.trim()}
              className="flex-shrink-0 rounded-xl">
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}