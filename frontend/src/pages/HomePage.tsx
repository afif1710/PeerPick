import React from 'react';
import HeroSection from '@/components/sections/HeroSection';
import TrendingNiches from '@/components/sections/TrendingNiches';
import FeaturedReviews from '@/components/sections/FeaturedReviews';
import AllNiches from '@/components/sections/AllNiches';

const HomePage: React.FC = () => {
  return (
    <main>
      <HeroSection />
      <TrendingNiches />
      <FeaturedReviews />
      <AllNiches />
    </main>
  );
};

export default HomePage;
