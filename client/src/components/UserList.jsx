import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function UserList({ users, onlineIds, currentUser }) {
  return (
    <div className="w-64 border-r border-border flex flex-col h-full bg-muted/30">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Online — {onlineIds.length}
        </h2>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {users.map(u => {
            const isOnline = onlineIds.some(o => o.userId === u._id);
            return (
              <div key={u._id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                <div className="relative flex-shrink-0">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
                      {u.username[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {/* Online indicator dot */}
                  <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-background
                    ${isOnline ? 'bg-green-500 animate-pulse-dot' : 'bg-gray-300'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {u.username}
                    {u._id === currentUser?.id && (
                      <span className="text-xs text-muted-foreground ml-1">(you)</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isOnline ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}