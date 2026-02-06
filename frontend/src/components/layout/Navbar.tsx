import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Menu, Search, Bell, Plus, User, LogOut, Settings, 
  Bookmark, Moon, Sun, Shield, ChevronDown 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/theme-provider';
import { useAuthStore, useUIStore, useNotificationStore, demoLogin, demoAdminLogin } from '@/store';
import SearchBar from '@/components/common/SearchBar';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, user, isAdmin, logout } = useAuthStore();
  const { toggleSidebar, openAuthModal, openComposer, searchOpen, toggleSearch } = useUIStore();
  const { unreadCount } = useNotificationStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="container flex h-16 items-center justify-between gap-4">
        {/* Left section */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={toggleSidebar}
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <Link 
            to="/" 
            className="flex items-center gap-2 font-bold text-xl"
            aria-label="NicheReviews Home"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">NR</span>
            </div>
            <span className="hidden sm:inline">NicheReviews</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 ml-4">
            <Link to="/niches">
              <Button variant="ghost" size="sm">
                Explore
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  Categories
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem onClick={() => navigate('/niches/mechanical-keyboards')}>
                  Mechanical Keyboards
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/niches/specialty-coffee')}>
                  Specialty Coffee
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/niches/audiophile-headphones')}>
                  Audiophile Headphones
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/niches/k-beauty-skincare')}>
                  K-Beauty & Skincare
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/niches')}>
                  View All Niches
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Center - Search */}
        <div className="flex-1 max-w-md hidden lg:block">
          <SearchBar variant="navbar" />
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Mobile search toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={toggleSearch}
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          {isAuthenticated ? (
            <>
              {/* Write Review Button */}
              <Button
                size="sm"
                onClick={openComposer}
                className="hidden sm:flex"
              >
                <Plus className="h-4 w-4 mr-2" />
                Write Review
              </Button>
              <Button
                size="icon"
                onClick={openComposer}
                className="sm:hidden"
                aria-label="Write review"
              >
                <Plus className="h-5 w-5" />
              </Button>

              {/* Notifications */}
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => navigate('/activity')}
                aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <Badge 
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    variant="destructive"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Badge>
                )}
              </Button>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative" aria-label="User menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.avatar} alt={user?.name} />
                      <AvatarFallback>{user?.name?.[0] || 'U'}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="font-medium">{user?.name}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate(`/profile/${user?.id}`)}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/saved')}>
                    <Bookmark className="mr-2 h-4 w-4" />
                    Saved Reviews
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/activity')}>
                    <Bell className="mr-2 h-4 w-4" />
                    Activity
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/settings')}>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate('/admin')}>
                        <Shield className="mr-2 h-4 w-4" />
                        Admin Dashboard
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => openAuthModal('login')}>
                Sign In
              </Button>
              <Button size="sm" onClick={() => openAuthModal('signup')}>
                Sign Up
              </Button>
              {/* Demo buttons for testing */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="hidden md:flex">
                    Demo
                    <ChevronDown className="ml-1 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={demoLogin}>
                    Demo User Login
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={demoAdminLogin}>
                    Demo Admin Login
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </nav>

      {/* Mobile search overlay */}
      {searchOpen && (
        <div className="lg:hidden p-4 border-t border-border bg-background">
          <SearchBar variant="default" onClose={toggleSearch} />
        </div>
      )}
    </header>
  );
};

export default Navbar;
