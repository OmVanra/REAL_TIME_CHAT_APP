export default function TypingIndicator({ users }) {
  if (!users.length) return null;
  return (
    <div className="flex items-center gap-2 px-4 py-1 animate-fade-in">
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <span key={i}
            className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
      <span className="text-xs text-muted-foreground">
        {users.length === 1 ? `${users[0]} is typing…` : 'Several people are typing…'}
      </span>
    </div>
  );
}