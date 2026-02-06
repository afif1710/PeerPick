import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, TrendingUp, Grid, List } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import NicheCard from '@/components/common/NicheCard';
import { useNiches } from '@/hooks/useApi';
import { cn } from '@/lib/utils';

const NichesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('popular');
  const showTrending = searchParams.get('trending') === 'true';

  const { data, isLoading } = useNiches({ search, limit: 50 });
  
  let niches = data?.data || [];
  
  // Filter trending if needed
  if (showTrending) {
    niches = niches.filter(n => n.trending);
  }

  // Sort niches
  if (sortBy === 'popular') {
    niches = [...niches].sort((a, b) => b.reviewCount - a.reviewCount);
  } else if (sortBy === 'newest') {
    niches = [...niches].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else if (sortBy === 'alphabetical') {
    niches = [...niches].sort((a, b) => a.name.localeCompare(b.name));
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(prev => {
      if (search) {
        prev.set('search', search);
      } else {
        prev.delete('search');
      }
      return prev;
    });
  };

  const toggleTrending = () => {
    setSearchParams(prev => {
      if (showTrending) {
        prev.delete('trending');
      } else {
        prev.set('trending', 'true');
      }
      return prev;
    });
  };

  return (
    <main className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {showTrending ? 'Trending Niches' : 'Explore Niches'}
        </h1>
        <p className="text-muted-foreground">
          {showTrending 
            ? 'Discover what the community is passionate about right now'
            : 'Browse all niches and find your next obsession'
          }
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search niches..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </form>

        <div className="flex gap-2">
          <Button
            variant={showTrending ? 'default' : 'outline'}
            onClick={toggleTrending}
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Trending
          </Button>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="alphabetical">A-Z</SelectItem>
            </SelectContent>
          </Select>

          <div className="hidden sm:flex border rounded-md">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">
          Showing {niches.length} niches
          {search && ` for "${search}"`}
        </p>
      </div>

      {/* Niches Grid/List */}
      {isLoading ? (
        <div className={cn(
          'grid gap-6',
          viewMode === 'grid' 
            ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1'
        )}>
          {[...Array(12)].map((_, i) => (
            <div key={i} className="rounded-xl overflow-hidden border border-border">
              <Skeleton className="aspect-video" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : niches.length > 0 ? (
        <div className={cn(
          'grid gap-6',
          viewMode === 'grid' 
            ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1'
        )}>
          {niches.map((niche) => (
            <NicheCard 
              key={niche.id} 
              niche={niche} 
              variant={viewMode === 'list' ? 'compact' : 'default'}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-lg text-muted-foreground mb-4">
            No niches found{search && ` for "${search}"`}
          </p>
          <Button variant="outline" onClick={() => setSearch('')}>
            Clear search
          </Button>
        </div>
      )}
    </main>
  );
};

export default NichesPage;
