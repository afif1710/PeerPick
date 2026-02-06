import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, UserPlus, UserMinus } from 'lucide-react';
import { User } from '@/types/api';
import { cn } from '@/lib/utils';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuthStore, useUIStore } from '@/store';

interface UserCardProps {
  user: User;
  variant?: 'default' | 'compact' | 'inline';
  showFollowButton?: boolean;
  className?: string;
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  variant = 'default',
  showFollowButton = true,
  className,
}) => {
  const { isAuthenticated, user: currentUser } = useAuthStore();
  const { openAuthModal } = useUIStore();
  const [isFollowing, setIsFollowing] = useState(false);
  const isOwnProfile = currentUser?.id === user.id;

  const handleFollow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setIsFollowing(!isFollowing);
  };

  if (variant === 'inline') {
    return (
      <Link
        to={`/profile/${user.id}`}
        className={cn(
          'flex items-center gap-2 hover:opacity-80 transition-opacity',
          className
        )}
      >
        <Avatar className="w-6 h-6">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback>{user.name[0]}</AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium">{user.name}</span>
        {user.verified && (
          <CheckCircle className="w-3 h-3 text-blue-500" />
        )}
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link
        to={`/profile/${user.id}`}
        className={cn(
          'flex items-center gap-3 p-3 rounded-lg bg-card border border-border',
          'hover:border-primary/50 hover:shadow-md transition-all duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          className
        )}
      >
        <Avatar className="w-10 h-10">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback>{user.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-medium text-sm truncate">{user.name}</span>
            {user.verified && (
              <CheckCircle className="w-3 h-3 text-blue-500 flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {user.reviewCount} reviews
          </p>
        </div>
      </Link>
    );
  }

  return (
    <div
      className={cn(
        'rounded-xl overflow-hidden bg-card border border-border p-4',
        'hover:border-primary/30 hover:shadow-md transition-all duration-200',
        className
      )}
    >
      <Link
        to={`/profile/${user.id}`}
        className="flex flex-col items-center text-center focus:outline-none"
      >
        <Avatar className="w-16 h-16 mb-3">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback className="text-lg">{user.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex items-center gap-1 mb-1">
          <h3 className="font-semibold">{user.name}</h3>
          {user.verified && (
            <CheckCircle className="w-4 h-4 text-blue-500" />
          )}
        </div>
        {user.role !== 'user' && (
          <Badge variant="secondary" className="mb-2 text-xs capitalize">
            {user.role}
          </Badge>
        )}
        {user.bio && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {user.bio}
          </p>
        )}
        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-3">
          <div>
            <span className="font-semibold text-foreground">{user.reviewCount}</span>
            <span className="ml-1">reviews</span>
          </div>
          <div>
            <span className="font-semibold text-foreground">{user.followerCount.toLocaleString()}</span>
            <span className="ml-1">followers</span>
          </div>
        </div>
      </Link>
      {showFollowButton && !isOwnProfile && (
        <Button
          variant={isFollowing ? 'outline' : 'default'}
          size="sm"
          className="w-full"
          onClick={handleFollow}
        >
          {isFollowing ? (
            <>
              <UserMinus className="w-4 h-4 mr-2" />
              Unfollow
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4 mr-2" />
              Follow
            </>
          )}
        </Button>
      )}
    </div>
  );
};

export default UserCard;
