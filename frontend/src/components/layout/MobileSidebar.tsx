import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  X, Home, Compass, TrendingUp, Bookmark, User, 
  Settings, Shield, LogOut, LogIn, UserPlus 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useAuthStore, useUIStore, demoLogin } from '@/store';
import { niches } from '@/data/seed';

export const MobileSidebar: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, isAdmin, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, openAuthModal } = useUIStore();

  const handleNavigation = (path: string) => {
    navigate(path);
    toggleSidebar();
  };

  const handleAuth = (view: 'login' | 'signup') => {
    toggleSidebar();
    openAuthModal(view);
  };

  const handleLogout = () => {
    logout();
    toggleSidebar();
    navigate('/');
  };

  const trendingNiches = niches.filter(n => n.trending).slice(0, 5);

  return (
    <>
      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-72 bg-background border-r border-border',
          'transform transition-transform duration-300 ease-in-out md:hidden',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Mobile navigation"
        aria-hidden={!sidebarOpen}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <Link 
            to="/" 
            onClick={toggleSidebar}
            className="flex items-center gap-2 font-bold text-lg"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">NR</span>
            </div>
            <span>NicheReviews</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="h-[calc(100vh-65px)]">
          <div className="p-4">
            {/* User section */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 mb-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-2 mb-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => handleAuth('login')}
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => handleAuth('signup')}
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Sign Up
                </Button>
              </div>
            )}

            {/* Demo button */}
            {!isAuthenticated && (
              <Button 
                variant="secondary" 
                className="w-full mb-4"
                onClick={() => {
                  demoLogin();
                  toggleSidebar();
                }}
              >
                Try Demo Account
              </Button>
            )}

            {/* Main navigation */}
            <nav className="space-y-1">
              <button
                onClick={() => handleNavigation('/')}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left"
              >
                <Home className="h-5 w-5" />
                <span>Home</span>
              </button>
              <button
                onClick={() => handleNavigation('/niches')}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left"
              >
                <Compass className="h-5 w-5" />
                <span>Explore Niches</span>
              </button>
              <button
                onClick={() => handleNavigation('/niches?trending=true')}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left"
              >
                <TrendingUp className="h-5 w-5" />
                <span>Trending</span>
              </button>
            </nav>

            <Separator className="my-4" />

            {/* Trending niches */}
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-3">
                Trending Niches
              </h3>
              <nav className="space-y-1">
                {trendingNiches.map((niche) => (
                  <button
                    key={niche.id}
                    onClick={() => handleNavigation(`/niches/${niche.slug}`)}
                    className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    {niche.image && (
                      <img 
                        src={niche.image} 
                        alt="" 
                        className="w-6 h-6 rounded object-cover"
                      />
                    )}
                    <span className="text-sm truncate">{niche.name}</span>
                  </button>
                ))}
              </nav>
            </div>

            {isAuthenticated && (
              <>
                <Separator className="my-4" />

                {/* User navigation */}
                <nav className="space-y-1">
                  <button
                    onClick={() => handleNavigation(`/profile/${user?.id}`)}
                    className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <User className="h-5 w-5" />
                    <span>Profile</span>
                  </button>
                  <button
                    onClick={() => handleNavigation('/saved')}
                    className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <Bookmark className="h-5 w-5" />
                    <span>Saved Reviews</span>
                  </button>
                  <button
                    onClick={() => handleNavigation('/settings')}
                    className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <Settings className="h-5 w-5" />
                    <span>Settings</span>
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleNavigation('/admin')}
                      className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted transition-colors text-left text-primary"
                    >
                      <Shield className="h-5 w-5" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}
                </nav>

                <Separator className="my-4" />

                <Button
                  variant="ghost"
                  className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Log out
                </Button>
              </>
            )}
          </div>
        </ScrollArea>
      </aside>
    </>
  );
};

export default MobileSidebar;
