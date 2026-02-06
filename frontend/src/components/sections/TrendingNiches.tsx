import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import NicheCard from '@/components/common/NicheCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useNiches } from '@/hooks/useApi';

export const TrendingNiches: React.FC = () => {
  const { data, isLoading } = useNiches({ limit: 20 });
  
  const trendingNiches = data?.data.filter(n => n.trending).slice(0, 6) || [];

  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Trending Niches</h2>
            <p className="text-muted-foreground">
              Discover what the community is passionate about right now
            </p>
          </div>
          <Link to="/niches?trending=true">
            <Button variant="outline">
              View All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl overflow-hidden border border-border">
                <Skeleton className="aspect-video" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingNiches.map((niche) => (
              <NicheCard key={niche.id} niche={niche} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default TrendingNiches;
