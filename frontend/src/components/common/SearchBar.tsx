import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2, FileText, Hash, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSearch } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';

interface SearchBarProps {
  variant?: 'default' | 'hero' | 'navbar';
  placeholder?: string;
  className?: string;
  onClose?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  variant = 'default',
  placeholder = 'Search reviews, niches, users...',
  className,
  onClose,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const { data, isLoading } = useSearch(debouncedQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
      onClose?.();
    }
  };

  const handleResultClick = (path: string) => {
    navigate(path);
    setQuery('');
    setIsOpen(false);
    onClose?.();
  };

  const results = data?.results;
  const hasResults = results && (
    results.reviews.length > 0 || 
    results.niches.length > 0 || 
    results.users.length > 0
  );

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <form onSubmit={handleSubmit}>
        <div className={cn(
          'relative flex items-center',
          variant === 'hero' && 'max-w-2xl mx-auto'
        )}>
          <Search className={cn(
            'absolute left-3 text-muted-foreground',
            variant === 'hero' ? 'w-5 h-5' : 'w-4 h-4'
          )} />
          <Input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder={placeholder}
            className={cn(
              'pl-10 pr-10',
              variant === 'hero' && 'h-14 text-lg rounded-full shadow-lg',
              variant === 'navbar' && 'h-9 w-64 bg-secondary/50'
            )}
            aria-label="Search"
            aria-expanded={isOpen && hasResults}
            aria-controls="search-results"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-2 h-6 w-6 p-0"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </form>

      {isOpen && query.length >= 2 && (
        <div
          id="search-results"
          className={cn(
            'absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-lg shadow-lg overflow-hidden z-50',
            variant === 'hero' && 'max-w-2xl mx-auto'
          )}
          role="listbox"
        >
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : hasResults ? (
            <div className="max-h-96 overflow-y-auto">
              {results.niches.length > 0 && (
                <div className="p-2">
                  <p className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase">
                    Niches
                  </p>
                  {results.niches.slice(0, 3).map((niche) => (
                    <button
                      key={niche.id}
                      onClick={() => handleResultClick(`/niches/${niche.slug}`)}
                      className="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accent transition-colors text-left"
                      role="option"
                    >
                      <Hash className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{niche.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {niche.reviewCount.toLocaleString()} reviews
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {results.reviews.length > 0 && (
                <div className="p-2 border-t border-border">
                  <p className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase">
                    Reviews
                  </p>
                  {results.reviews.slice(0, 3).map((review) => (
                    <button
                      key={review.id}
                      onClick={() => handleResultClick(`/reviews/${review.id}`)}
                      className="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accent transition-colors text-left"
                      role="option"
                    >
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{review.title}</p>
                        <p className="text-xs text-muted-foreground">
                          in {review.niche.name}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {results.users.length > 0 && (
                <div className="p-2 border-t border-border">
                  <p className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase">
                    Users
                  </p>
                  {results.users.slice(0, 3).map((user) => (
                    <button
                      key={user.id}
                      onClick={() => handleResultClick(`/profile/${user.id}`)}
                      className="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accent transition-colors text-left"
                      role="option"
                    >
                      <User className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.reviewCount} reviews
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <button
                onClick={handleSubmit}
                className="w-full p-3 text-sm text-primary font-medium hover:bg-accent transition-colors border-t border-border"
              >
                View all results for "{query}"
              </button>
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <p>No results found for "{query}"</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
