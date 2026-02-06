import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SearchBar from '@/components/common/SearchBar';
import { IMAGES } from '@/data/seed';
import { useAuthStore, useUIStore } from '@/store';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { openAuthModal, openComposer } = useUIStore();

  const handleWriteReview = () => {
    if (isAuthenticated) {
      openComposer();
    } else {
      openAuthModal('signup');
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="container relative py-16 md:py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              <span>The #1 Niche Review Platform</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Discover{' '}
              <span className="text-primary">Authentic Reviews</span>{' '}
              from Passionate Enthusiasts
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0">
              Join a community of experts sharing in-depth reviews across every niche imaginable. 
              From mechanical keyboards to specialty coffee, find trusted opinions that matter.
            </p>

            {/* Search */}
            <div className="mb-8">
              <SearchBar variant="hero" placeholder="Search reviews, niches, or users..." />
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" onClick={handleWriteReview}>
                Write a Review
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/niches')}>
                Explore Niches
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-8 mt-12">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">50K+</p>
                <p className="text-sm text-muted-foreground">Reviews</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">200+</p>
                <p className="text-sm text-muted-foreground">Niches</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">25K+</p>
                <p className="text-sm text-muted-foreground">Members</p>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative hidden lg:block">
            <div className="relative">
              <img
                src={IMAGES.hero}
                alt="NicheReviews Platform"
                className="w-full rounded-2xl shadow-2xl"
              />
              
              {/* Floating cards */}
              <div className="absolute -left-8 top-1/4 bg-card p-4 rounded-xl shadow-lg border border-border animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="font-semibold">Trending Now</p>
                    <p className="text-sm text-muted-foreground">Mechanical Keyboards</p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-8 bottom-1/4 bg-card p-4 rounded-xl shadow-lg border border-border animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-semibold">Active Community</p>
                    <p className="text-sm text-muted-foreground">5K+ online now</p>
                  </div>
                </div>
              </div>

              <div className="absolute left-1/4 -bottom-4 bg-card p-4 rounded-xl shadow-lg border border-border animate-fade-in" style={{ animationDelay: '0.4s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-purple-500" />
                  </div>
                  <div>
                    <p className="font-semibold">New Review</p>
                    <p className="text-sm text-muted-foreground">Just published</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
