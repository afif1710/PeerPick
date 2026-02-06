import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import NicheCard from '@/components/common/NicheCard';
import { useNiches } from '@/hooks/useApi';

export const AllNiches: React.FC = () => {
  const { data } = useNiches({ limit: 12 });
  const niches = data?.data || [];

  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Explore All Niches</h2>
            <p className="text-muted-foreground">
              Find your passion and connect with like-minded enthusiasts
            </p>
          </div>
          <Link to="/niches">
            <Button variant="outline">
              Browse All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {niches.map((niche) => (
            <NicheCard key={niche.id} niche={niche} variant="compact" />
          ))}
        </div>
      </div>
    </section>
  );
};

export default AllNiches;
