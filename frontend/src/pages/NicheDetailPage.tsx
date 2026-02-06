import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Users, FileText, TrendingUp, Filter, CheckCircle, 
  Image, Video, SortAsc, Loader2 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import ReviewCard from '@/components/common/ReviewCard';
import UserCard from '@/components/common/UserCard';
import { useNicheBySlug, useReviews } from '@/hooks/useApi';
import { useAuthStore, useUIStore } from '@/store';
import { users } from '@/data/seed';
import { cn } from '@/lib/utils';

const NicheDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuthStore();
  const { openAuthModal } = useUIStore();
  
  const [sort, setSort] = useState('recent');
  const [filters, setFilters] = useState({
    verified: false,
    hasImages: false,
    hasVideo: false,
  });
  const [page, setPage] = useState(1);
  const [isFollowing, setIsFollowing] = useState(false);

  const { data: niche, isLoading: nicheLoading } = useNicheBySlug(slug || '');
  const { data: reviewsData, isLoading: reviewsLoading } = useReviews(slug || '', {
    page,
    limit: 10,
    sort,
    filters,
  });

  const reviews = reviewsData?.data || [];
  const hasMore = reviewsData?.hasMore || false;

  // Get top reviewers for this niche (mock)
  const topReviewers = users.slice(0, 5);

  const handleFollow = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setIsFollowing(!isFollowing);
  };

  const handleFilterChange = (key: keyof typeof filters) => {
    setFilters(prev => ({ ...prev, [key]: !prev[key] }));
    setPage(1);
  };

  if (nicheLoading) {
    return (
      <main className="container py-8">
        <Skeleton className="h-64 w-full rounded-2xl mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
          <div>
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </main>
    );
  }

  if (!niche) {
    return (
      <main className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Niche not found</h1>
        <p className="text-muted-foreground mb-8">
          The niche you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/niches">
          <Button>Browse All Niches</Button>
        </Link>
      </main>
    );
  }

  return (
    <main>
      {/* Hero Banner */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        {niche.image ? (
          <img
            src={niche.image}
            alt={niche.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                {niche.trending && (
                  <Badge className="mb-2 bg-green-500/90 text-white border-0">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Trending
                  </Badge>
                )}
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {niche.name}
                </h1>
                <p className="text-white/80 max-w-2xl">{niche.description}</p>
              </div>
              <Button
                variant={isFollowing ? 'outline' : 'default'}
                onClick={handleFollow}
                className={cn(
                  isFollowing && 'bg-white/10 border-white/30 text-white hover:bg-white/20'
                )}
              >
                {isFollowing ? 'Following' : 'Follow Niche'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="border-b border-border bg-card">
        <div className="container py-4">
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="font-semibold">{niche.reviewCount.toLocaleString()}</span>
              <span className="text-muted-foreground">reviews</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="font-semibold">{niche.followerCount.toLocaleString()}</span>
              <span className="text-muted-foreground">followers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Reviews Column */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
                <SelectTrigger className="w-full sm:w-48">
                  <SortAsc className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Most Recent</SelectItem>
                  <SelectItem value="top_rated">Top Rated</SelectItem>
                  <SelectItem value="most_liked">Most Liked</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="verified"
                    checked={filters.verified}
                    onCheckedChange={() => handleFilterChange('verified')}
                  />
                  <Label htmlFor="verified" className="text-sm flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Verified
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasImages"
                    checked={filters.hasImages}
                    onCheckedChange={() => handleFilterChange('hasImages')}
                  />
                  <Label htmlFor="hasImages" className="text-sm flex items-center gap-1">
                    <Image className="w-3 h-3" />
                    Has Images
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasVideo"
                    checked={filters.hasVideo}
                    onCheckedChange={() => handleFilterChange('hasVideo')}
                  />
                  <Label htmlFor="hasVideo" className="text-sm flex items-center gap-1">
                    <Video className="w-3 h-3" />
                    Has Video
                  </Label>
                </div>
              </div>
            </div>

            {/* Reviews List */}
            {reviewsLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-64 w-full rounded-xl" />
                ))}
              </div>
            ) : reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((review) => (
                  <ReviewCard 
                    key={review.id} 
                    review={review} 
                    showNiche={false}
                  />
                ))}

                {/* Load More */}
                {hasMore && (
                  <div className="text-center pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setPage(p => p + 1)}
                    >
                      Load More Reviews
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-16 bg-muted/30 rounded-xl">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No reviews yet</h3>
                <p className="text-muted-foreground mb-4">
                  Be the first to share your experience!
                </p>
                <Button onClick={() => isAuthenticated ? null : openAuthModal('signup')}>
                  Write a Review
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Top Reviewers */}
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="font-semibold mb-4">Top Reviewers</h3>
              <div className="space-y-3">
                {topReviewers.map((user) => (
                  <UserCard 
                    key={user.id} 
                    user={user} 
                    variant="compact"
                    showFollowButton={false}
                  />
                ))}
              </div>
            </div>

            {/* Related Niches */}
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="font-semibold mb-4">Related Niches</h3>
              <div className="space-y-2">
                <Link 
                  to="/niches/specialty-coffee"
                  className="block p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <p className="font-medium text-sm">Specialty Coffee</p>
                  <p className="text-xs text-muted-foreground">2,156 reviews</p>
                </Link>
                <Link 
                  to="/niches/home-espresso"
                  className="block p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <p className="font-medium text-sm">Home Espresso</p>
                  <p className="text-xs text-muted-foreground">1,876 reviews</p>
                </Link>
                <Link 
                  to="/niches/audiophile-headphones"
                  className="block p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <p className="font-medium text-sm">Audiophile Headphones</p>
                  <p className="text-xs text-muted-foreground">1,532 reviews</p>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default NicheDetailPage;
