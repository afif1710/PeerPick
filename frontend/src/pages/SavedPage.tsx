import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReviewCard from '@/components/common/ReviewCard';
import { useSavedStore, useAuthStore } from '@/store';

const SavedPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { savedReviews } = useSavedStore();

  if (!isAuthenticated) {
    return (
      <main className="container py-16 text-center">
        <Bookmark className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
        <h1 className="text-2xl font-bold mb-4">Sign in to view saved reviews</h1>
        <p className="text-muted-foreground mb-8">
          Save reviews to read later and build your personal collection.
        </p>
      </main>
    );
  }

  return (
    <main className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Saved Reviews</h1>
        <p className="text-muted-foreground">
          {savedReviews.length} saved review{savedReviews.length !== 1 ? 's' : ''}
        </p>
      </div>

      {savedReviews.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-muted/30 rounded-xl">
          <Bookmark className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No saved reviews yet</h3>
          <p className="text-muted-foreground mb-4">
            Click the bookmark icon on any review to save it for later.
          </p>
          <Link to="/niches">
            <Button>Explore Reviews</Button>
          </Link>
        </div>
      )}
    </main>
  );
};

export default SavedPage;
