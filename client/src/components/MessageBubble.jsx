import { format } from 'date-fns';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function MessageBubble({ message, isOwn, showAvatar }) {
  const ts   = message.createdAt ? new Date(message.createdAt) : null;
  const time = ts && !isNaN(ts) ? format(ts, 'HH:mm') : '';

  return (
    <div className={`flex items-end gap-2 group animate-slide-up
      ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>

      {/* Avatar — only for others, and only when first in a sequence */}
      <div className="w-8 flex-shrink-0">
        {!isOwn && showAvatar && (
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-indigo-100 text-indigo-700 font-semibold">
              {message.sender?.username?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        )}
      </div>

      <div className={`flex flex-col max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
        {showAvatar && !isOwn && (
          <span className="text-xs text-muted-foreground mb-1 ml-1">
            {message.sender?.username}
          </span>
        )}

        <div className={`px-4 py-2 rounded-2xl text-sm leading-relaxed break-words
          ${isOwn
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-muted text-foreground rounded-bl-sm'
          }`}>
          {message.content}
        </div>

        {/* Timestamp — visible on hover */}
        <span className="text-[10px] text-muted-foreground mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {time}
        </span>
      </div>
    </div>
  );
}