import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, MessageCircle, UserPlus, CheckCircle, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNotificationStore, useAuthStore } from '@/store';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

const iconMap = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
  mention: MessageCircle,
  system: CheckCircle,
};

const ActivityPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotificationStore();

  if (!isAuthenticated) {
    return (
      <main className="container py-16 text-center">
        <Bell className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
        <h1 className="text-2xl font-bold mb-4">Sign in to view your activity</h1>
        <p className="text-muted-foreground mb-8">
          Track your notifications, likes, and comments all in one place.
        </p>
      </main>
    );
  }

  const unreadNotifications = notifications.filter(n => !n.read);
  const readNotifications = notifications.filter(n => n.read);

  return (
    <main className="container py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Activity</h1>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'You\'re all caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            Mark all as read
          </Button>
        )}
      </div>

      <Tabs defaultValue="all">
        <TabsList className="mb-6">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">
            Unread
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {notifications.length > 0 ? (
            <div className="space-y-2">
              {notifications.map((notification) => {
                const Icon = iconMap[notification.type] || Bell;
                return (
                  <Link
                    key={notification.id}
                    to={notification.link || '#'}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                    className={cn(
                      'flex items-start gap-4 p-4 rounded-lg border border-border transition-colors',
                      'hover:bg-muted/50',
                      !notification.read && 'bg-primary/5 border-primary/20'
                    )}
                  >
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                      notification.type === 'like' && 'bg-red-500/10 text-red-500',
                      notification.type === 'comment' && 'bg-blue-500/10 text-blue-500',
                      notification.type === 'follow' && 'bg-green-500/10 text-green-500',
                      notification.type === 'system' && 'bg-purple-500/10 text-purple-500'
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{notification.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                    )}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-muted/30 rounded-xl">
              <Bell className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">No notifications yet</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="unread">
          {unreadNotifications.length > 0 ? (
            <div className="space-y-2">
              {unreadNotifications.map((notification) => {
                const Icon = iconMap[notification.type] || Bell;
                return (
                  <Link
                    key={notification.id}
                    to={notification.link || '#'}
                    onClick={() => markAsRead(notification.id)}
                    className="flex items-start gap-4 p-4 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors"
                  >
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                      notification.type === 'like' && 'bg-red-500/10 text-red-500',
                      notification.type === 'comment' && 'bg-blue-500/10 text-blue-500',
                      notification.type === 'follow' && 'bg-green-500/10 text-green-500',
                      notification.type === 'system' && 'bg-purple-500/10 text-purple-500'
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{notification.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-muted/30 rounded-xl">
              <CheckCircle className="w-12 h-12 mx-auto text-green-500/30 mb-4" />
              <p className="text-muted-foreground">All caught up!</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default ActivityPage;
