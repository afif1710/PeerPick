import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Image, Video, CheckCircle, Bookmark } from 'lucide-react';
import { Review } from '@/types/api';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Rating from './Rating';
import { useSavedStore, useAuthStore, useUIStore } from '@/store';
import { formatDistanceToNow } from 'date-fns';

interface ReviewCardProps {
  review: Review;
  variant?: 'default' | 'compact' | 'featured';
  showNiche?: boolean;
  className?: string;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  review,
  variant = 'default',
  showNiche = true,
  className,
}) => {
  const { isAuthenticated } = useAuthStore();
  const { openAuthModal } = useUIStore();
  const { savedReviews, addToSaved, removeFromSaved } = useSavedStore();
  const isSaved = savedReviews.some(r => r.id === review.id);
  const [liked, setLiked] = React.useState(review.liked || false);
  const [likeCount, setLikeCount] = React.useState(review.likeCount);

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    if (isSaved) {
      removeFromSaved(review.id);
    } else {
      addToSaved(review);
    }
  };

  const timeAgo = formatDistanceToNow(new Date(review.createdAt), { addSuffix: true });

  if (variant === 'compact') {
    return (
      <Link
        to={`/reviews/${review.id}`}
        className={cn(
          'flex gap-4 p-4 rounded-lg bg-card border border-border',
          'hover:border-primary/50 hover:shadow-md transition-all duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          className
        )}
      >
        {review.images[0] && (
          <img
            src={review.images[0]}
            alt=""
            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm line-clamp-1 mb-1">{review.title}</h3>
          <Rating value={review.rating} readonly size="sm" className="mb-1" />
          <p className="text-xs text-muted-foreground line-clamp-2">{review.body}</p>
        </div>
      </Link>
    );
  }

  if (variant === 'featured') {
    return (
      <Link
        to={`/reviews/${review.id}`}
        className={cn(
          'group block rounded-2xl overflow-hidden bg-card border border-border',
          'hover:shadow-xl transition-all duration-300',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          className
        )}
      >
        {review.images[0] && (
          <div className="relative aspect-video overflow-hidden">
            <img
              src={review.images[0]}
              alt=""
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              {review.verified && (
                <Badge className="bg-blue-500/90 text-white border-0">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>
          </div>
        )}
        <div className="p-5">
          {showNiche && (
            <Badge variant="secondary" className="mb-2">
              {review.niche.name}
            </Badge>
          )}
          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {review.title}
          </h3>
          <Rating value={review.rating} readonly size="md" className="mb-3" />
          <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
            {review.body}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src={review.author.avatar} alt={review.author.name} />
                <AvatarFallback>{review.author.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{review.author.name}</p>
                <p className="text-xs text-muted-foreground">{timeAgo}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="flex items-center gap-1 text-sm">
                <Heart className={cn('w-4 h-4', liked && 'fill-red-500 text-red-500')} />
                {likeCount}
              </span>
              <span className="flex items-center gap-1 text-sm">
                <MessageCircle className="w-4 h-4" />
                {review.commentCount}
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <article
      className={cn(
        'group rounded-xl overflow-hidden bg-card border border-border',
        'hover:border-primary/30 hover:shadow-lg transition-all duration-300',
        className
      )}
    >
      <Link
        to={`/reviews/${review.id}`}
        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
      >
        {review.images[0] && (
          <div className="relative aspect-video overflow-hidden">
            <img
              src={review.images[0]}
              alt=""
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute top-3 left-3 flex gap-2">
              {review.images.length > 1 && (
                <Badge variant="secondary" className="bg-black/60 text-white border-0">
                  <Image className="w-3 h-3 mr-1" />
                  {review.images.length}
                </Badge>
              )}
              {review.video && (
                <Badge variant="secondary" className="bg-black/60 text-white border-0">
                  <Video className="w-3 h-3 mr-1" />
                  Video
                </Badge>
              )}
            </div>
            {review.verified && (
              <Badge className="absolute top-3 right-3 bg-blue-500/90 text-white border-0">
                <CheckCircle className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>
        )}
        <div className="p-4">
          {showNiche && (
            <Badge variant="outline" className="mb-2 text-xs">
              {review.niche.name}
            </Badge>
          )}
          <h3 className="font-semibold text-base mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {review.title}
          </h3>
          <Rating value={review.rating} readonly size="sm" className="mb-2" />
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {review.body}
          </p>
        </div>
      </Link>
      <div className="px-4 pb-4 flex items-center justify-between">
        <Link 
          to={`/profile/${review.author.id}`}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Avatar className="w-7 h-7">
            <AvatarImage src={review.author.avatar} alt={review.author.name} />
            <AvatarFallback>{review.author.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-xs font-medium">{review.author.name}</p>
            <p className="text-xs text-muted-foreground">{timeAgo}</p>
          </div>
        </Link>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={handleLike}
            aria-label={liked ? 'Unlike' : 'Like'}
          >
            <Heart className={cn('w-4 h-4', liked && 'fill-red-500 text-red-500')} />
          </Button>
          <span className="text-xs text-muted-foreground w-6">{likeCount}</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={handleSave}
            aria-label={isSaved ? 'Unsave' : 'Save'}
          >
            <Bookmark className={cn('w-4 h-4', isSaved && 'fill-primary text-primary')} />
          </Button>
        </div>
      </div>
    </article>
  );
};

export default ReviewCard;
