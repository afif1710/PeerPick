import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MobileSidebar from '@/components/layout/MobileSidebar';
import AuthModal from '@/components/modals/AuthModal';
import ComposerModal from '@/components/modals/ComposerModal';
import Lightbox from '@/components/common/Lightbox';
import HomePage from '@/pages/HomePage';
import NichesPage from '@/pages/NichesPage';
import NicheDetailPage from '@/pages/NicheDetailPage';
import ReviewDetailPage from '@/pages/ReviewDetailPage';
import SearchPage from '@/pages/SearchPage';
import ProfilePage from '@/pages/ProfilePage';
import AdminPage from '@/pages/AdminPage';
import ActivityPage from '@/pages/ActivityPage';
import SavedPage from '@/pages/SavedPage';

const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
      >
        Skip to main content
      </a>

      <Navbar />
      <MobileSidebar />
      
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/niches" element={<NichesPage />} />
          <Route path="/niches/:slug" element={<NicheDetailPage />} />
          <Route path="/reviews/:id" element={<ReviewDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/saved" element={<SavedPage />} />
        </Routes>
      </main>

      <Footer />

      {/* Global Modals */}
      <AuthModal />
      <ComposerModal />
      <Lightbox />
    </div>
  );
};

export default AppLayout;
