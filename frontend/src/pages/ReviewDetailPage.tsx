import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Heart, MessageCircle, Share2, Bookmark, Flag, 
  CheckCircle, ChevronLeft, ChevronRight, X, Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import Rating from '@/components/common/Rating';
import ReviewCard from '@/components/common/ReviewCard';
import UserCard from '@/components/common/UserCard';
import { useReviewById } from '@/hooks/useApi';
import { useAuthStore, useUIStore, useSavedStore } from '@/store';
import { useToast } from '@/hooks/use-toast';
import { allReviews, comments } from '@/data/seed';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

const ReviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuthStore();
  const { openAuthModal, openLightbox } = useUIStore();
  const { savedReviews, addToSaved, removeFromSaved } = useSavedStore();

  const { data, isLoading } = useReviewById(id || '');
  const review = data?.review;

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(review?.likeCount || 0);
  const [commentText, setCommentText] = useState('');
  const [localComments, setLocalComments] = useState(comments);

  const isSaved = review ? savedReviews.some(r => r.id === review.id) : false;

  // Related reviews (same niche)
  const relatedReviews = review 
    ? allReviews.filter(r => r.niche.id === review.niche.id && r.id !== review.id).slice(0, 3)
    : [];

  const handleLike = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  const handleSave = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    if (review) {
      if (isSaved) {
        removeFromSaved(review.id);
        toast({ title: 'Removed from saved' });
      } else {
        addToSaved(review);
        toast({ title: 'Saved to your collection' });
      }
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: review?.title,
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: 'Link copied to clipboard' });
    }
  };

  const handleReport = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    toast({ title: 'Report submitted', description: 'Thank you for helping keep our community safe.' });
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    if (!commentText.trim()) return;

    const newComment = {
      id: `c${Date.now()}`,
      body: commentText,
      authorId: user!.id,
      author: user!,
      reviewId: id!,
      createdAt: new Date().toISOString(),
      likeCount: 0,
    };

    setLocalComments(prev => [newComment, ...prev]);
    setCommentText('');
    toast({ title: 'Comment posted' });
  };

  if (isLoading) {
    return (
      <main className="container py-8">
        <div className="max-w-4xl mx-auto">
          <Skeleton className="h-8 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/4 mb-8" />
          <Skeleton className="aspect-video w-full rounded-xl mb-8" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </main>
    );
  }

  if (!review) {
    return (
      <main className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Review not found</h1>
        <p className="text-muted-foreground mb-8">
          The review you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/">
          <Button>Go Home</Button>
        </Link>
      </main>
    );
  }

  const timeAgo = formatDistanceToNow(new Date(review.createdAt), { addSuffix: true });

  return (
    <main className="container py-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link to="/niches" className="hover:text-foreground">Niches</Link>
          <span>/</span>
          <Link to={`/niches/${review.niche.slug}`} className="hover:text-foreground">
            {review.niche.name}
          </Link>
        </nav>

        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <Link to={`/niches/${review.niche.slug}`}>
              <Badge variant="secondary">{review.niche.name}</Badge>
            </Link>
            {review.verified && (
              <Badge className="bg-blue-500/90 text-white border-0">
                <CheckCircle className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{review.title}</h1>
          <Rating value={review.rating} readonly size="lg" showValue className="mb-4" />
          
          {/* Author */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <Link 
              to={`/profile/${review.author.id}`}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <Avatar className="w-12 h-12">
                <AvatarImage src={review.author.avatar} alt={review.author.name} />
                <AvatarFallback>{review.author.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{review.author.name}</p>
                  {review.author.verified && (
                    <CheckCircle className="w-4 h-4 text-blue-500" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{timeAgo}</p>
              </div>
            </Link>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleLike}>
                <Heart className={cn('w-4 h-4 mr-2', liked && 'fill-red-500 text-red-500')} />
                {likeCount}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSave}>
                <Bookmark className={cn('w-4 h-4 mr-2', isSaved && 'fill-primary text-primary')} />
                Save
              </Button>
              <Button variant="ghost" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="ghost" size="sm" onClick={handleReport}>
                <Flag className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Images Gallery */}
        {review.images.length > 0 && (
          <div className="mb-8">
            <div 
              className="relative aspect-video rounded-xl overflow-hidden cursor-pointer"
              onClick={() => openLightbox(review.images, 0)}
            >
              <img
                src={review.images[0]}
                alt=""
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
              {review.images.length > 1 && (
                <Badge className="absolute bottom-4 right-4 bg-black/60 text-white border-0">
                  +{review.images.length - 1} more
                </Badge>
              )}
            </div>
            {review.images.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto pb-2">
                {review.images.slice(1).map((img, i) => (
                  <button
                    key={i}
                    onClick={() => openLightbox(review.images, i + 1)}
                    className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden"
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Video Embed */}
        {review.video && (
          <div className="mb-8 rounded-xl overflow-hidden">
            {review.video.provider === 'youtube' ? (
              <iframe
                src={`https://www.youtube.com/embed/${review.video.videoId}`}
                className="w-full aspect-video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <iframe
                src={`https://player.vimeo.com/video/${review.video.videoId}`}
                className="w-full aspect-video"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
        )}

        {/* Review Body */}
        <article className="prose prose-lg dark:prose-invert max-w-none mb-8">
          {review.body.split('\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </article>

        <Separator className="my-8" />

        {/* Comments Section */}
        <section className="mb-12">
          <h2 className="text-xl font-bold mb-6">
            Comments ({localComments.length})
          </h2>

          {/* Comment Form */}
          <form onSubmit={handleComment} className="mb-8">
            <div className="flex gap-4">
              <Avatar className="w-10 h-10 flex-shrink-0">
                <AvatarImage src={user?.avatar} alt={user?.name} />
                <AvatarFallback>{user?.name?.[0] || 'U'}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <Textarea
                  placeholder={isAuthenticated ? "Share your thoughts..." : "Sign in to comment"}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={!isAuthenticated}
                  rows={3}
                />
                <div className="flex justify-end mt-2">
                  <Button 
                    type="submit" 
                    disabled={!isAuthenticated || !commentText.trim()}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Post Comment
                  </Button>
                </div>
              </div>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-6">
            {localComments.map((comment) => (
              <div key={comment.id} className="flex gap-4">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarImage src={comment.author.avatar} alt={comment.author.name} />
                  <AvatarFallback>{comment.author.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{comment.author.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm">{comment.body}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <Button variant="ghost" size="sm" className="h-8 px-2">
                      <Heart className="w-3 h-3 mr-1" />
                      {comment.likeCount}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 px-2">
                      Reply
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Related Reviews */}
        {relatedReviews.length > 0 && (
          <section>
            <h2 className="text-xl font-bold mb-6">More from {review.niche.name}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedReviews.map((r) => (
                <ReviewCard key={r.id} review={r} showNiche={false} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default ReviewDetailPage;
