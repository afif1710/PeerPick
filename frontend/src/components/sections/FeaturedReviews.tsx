import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReviewCard from '@/components/common/ReviewCard';
import { Skeleton } from '@/components/ui/skeleton';
import { allReviews } from '@/data/seed';
import { cn } from '@/lib/utils';

export const FeaturedReviews: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Get top reviews sorted by likes
  const featuredReviews = [...allReviews]
    .sort((a, b) => b.likeCount - a.likeCount)
    .slice(0, 8);

  const itemsPerPage = 4;
  const totalPages = Math.ceil(featuredReviews.length / itemsPerPage);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % totalPages);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const visibleReviews = featuredReviews.slice(
    currentIndex * itemsPerPage,
    (currentIndex + 1) * itemsPerPage
  );

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Featured Reviews</h2>
            <p className="text-muted-foreground">
              Top-rated reviews from our community of experts
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={prevSlide}
              disabled={currentIndex === 0}
              aria-label="Previous reviews"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={nextSlide}
              disabled={currentIndex === totalPages - 1}
              aria-label="Next reviews"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {visibleReviews.map((review) => (
            <ReviewCard key={review.id} review={review} variant="default" />
          ))}
        </div>

        {/* Pagination dots */}
        <div className="flex justify-center gap-2">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={cn(
                'w-2 h-2 rounded-full transition-colors',
                i === currentIndex ? 'bg-primary' : 'bg-primary/30'
              )}
              aria-label={`Go to page ${i + 1}`}
            />
          ))}
        </div>

        <div className="text-center mt-8">
          <Link to="/search?sort=top_rated">
            <Button variant="outline">
              View All Top Reviews
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedReviews;
