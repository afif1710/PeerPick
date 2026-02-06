import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import ReviewCard from '@/components/common/ReviewCard';
import NicheCard from '@/components/common/NicheCard';
import UserCard from '@/components/common/UserCard';
import { useSearch } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 300);
  const [activeTab, setActiveTab] = useState('all');

  const { data, isLoading } = useSearch(debouncedQuery, activeTab === 'all' ? undefined : activeTab);
  const results = data?.results;

  useEffect(() => {
    if (debouncedQuery) {
      setSearchParams({ q: debouncedQuery });
    } else {
      setSearchParams({});
    }
  }, [debouncedQuery, setSearchParams]);

  const totalResults = results 
    ? results.reviews.length + results.niches.length + results.users.length 
    : 0;

  return (
    <main className="container py-8">
      {/* Search Header */}
      <div className="max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-center mb-6">Search</h1>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search reviews, niches, users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 h-14 text-lg rounded-full"
            autoFocus
          />
          {isLoading && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-muted-foreground" />
          )}
        </div>
      </div>

      {/* Results */}
      {debouncedQuery.length >= 2 ? (
        <>
          <p className="text-sm text-muted-foreground mb-6">
            {isLoading ? 'Searching...' : `${totalResults} results for "${debouncedQuery}"`}
          </p>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="all">
                All ({totalResults})
              </TabsTrigger>
              <TabsTrigger value="reviews">
                Reviews ({results?.reviews.length || 0})
              </TabsTrigger>
              <TabsTrigger value="niches">
                Niches ({results?.niches.length || 0})
              </TabsTrigger>
              <TabsTrigger value="users">
                Users ({results?.users.length || 0})
              </TabsTrigger>
            </TabsList>

            {isLoading ? (
              <div className="space-y-6">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-xl" />
                ))}
              </div>
            ) : (
              <>
                <TabsContent value="all" className="space-y-8">
                  {results?.niches.length > 0 && (
                    <section>
                      <h2 className="text-lg font-semibold mb-4">Niches</h2>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {results.niches.slice(0, 6).map((niche) => (
                          <NicheCard key={niche.id} niche={niche} variant="compact" />
                        ))}
                      </div>
                    </section>
                  )}

                  {results?.reviews.length > 0 && (
                    <section>
                      <h2 className="text-lg font-semibold mb-4">Reviews</h2>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {results.reviews.slice(0, 6).map((review) => (
                          <ReviewCard key={review.id} review={review} />
                        ))}
                      </div>
                    </section>
                  )}

                  {results?.users.length > 0 && (
                    <section>
                      <h2 className="text-lg font-semibold mb-4">Users</h2>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {results.users.slice(0, 4).map((user) => (
                          <UserCard key={user.id} user={user} />
                        ))}
                      </div>
                    </section>
                  )}

                  {totalResults === 0 && (
                    <div className="text-center py-16">
                      <p className="text-lg text-muted-foreground">
                        No results found for "{debouncedQuery}"
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Try different keywords or browse our niches
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="reviews">
                  {results?.reviews.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {results.reviews.map((review) => (
                        <ReviewCard key={review.id} review={review} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <p className="text-muted-foreground">No reviews found</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="niches">
                  {results?.niches.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {results.niches.map((niche) => (
                        <NicheCard key={niche.id} niche={niche} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <p className="text-muted-foreground">No niches found</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="users">
                  {results?.users.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {results.users.map((user) => (
                        <UserCard key={user.id} user={user} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <p className="text-muted-foreground">No users found</p>
                    </div>
                  )}
                </TabsContent>
              </>
            )}
          </Tabs>
        </>
      ) : (
        <div className="text-center py-16">
          <Search className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-lg text-muted-foreground">
            Enter at least 2 characters to search
          </p>
        </div>
      )}
    </main>
  );
};

export default SearchPage;
