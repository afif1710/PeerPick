import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Users, FileText } from 'lucide-react';
import { Niche } from '@/types/api';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface NicheCardProps {
  niche: Niche;
  variant?: 'default' | 'compact' | 'featured';
  className?: string;
}

export const NicheCard: React.FC<NicheCardProps> = ({
  niche,
  variant = 'default',
  className,
}) => {
  if (variant === 'compact') {
    return (
      <Link
        to={`/niches/${niche.slug}`}
        className={cn(
          'flex items-center gap-3 p-3 rounded-lg bg-card border border-border',
          'hover:border-primary/50 hover:shadow-md transition-all duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          className
        )}
      >
        {niche.image && (
          <img
            src={niche.image}
            alt={niche.name}
            className="w-12 h-12 rounded-lg object-cover"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate">{niche.name}</h3>
          <p className="text-xs text-muted-foreground">
            {niche.reviewCount.toLocaleString()} reviews
          </p>
        </div>
        {niche.trending && (
          <TrendingUp className="w-4 h-4 text-green-500 flex-shrink-0" />
        )}
      </Link>
    );
  }

  if (variant === 'featured') {
    return (
      <Link
        to={`/niches/${niche.slug}`}
        className={cn(
          'group relative overflow-hidden rounded-2xl aspect-[4/3]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          className
        )}
      >
        {niche.image && (
          <img
            src={niche.image}
            alt={niche.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          {niche.trending && (
            <Badge variant="secondary" className="mb-2 bg-green-500/90 text-white border-0">
              <TrendingUp className="w-3 h-3 mr-1" />
              Trending
            </Badge>
          )}
          <h3 className="text-xl font-bold text-white mb-1">{niche.name}</h3>
          <p className="text-sm text-white/80 line-clamp-2 mb-3">{niche.description}</p>
          <div className="flex items-center gap-4 text-xs text-white/70">
            <span className="flex items-center gap-1">
              <FileText className="w-3 h-3" />
              {niche.reviewCount.toLocaleString()} reviews
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {niche.followerCount.toLocaleString()} followers
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/niches/${niche.slug}`}
      className={cn(
        'group block rounded-xl overflow-hidden bg-card border border-border',
        'hover:border-primary/50 hover:shadow-lg transition-all duration-300',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        className
      )}
    >
      <div className="relative aspect-video overflow-hidden">
        {niche.image ? (
          <img
            src={niche.image}
            alt={niche.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
        )}
        {niche.trending && (
          <Badge 
            variant="secondary" 
            className="absolute top-3 right-3 bg-green-500/90 text-white border-0"
          >
            <TrendingUp className="w-3 h-3 mr-1" />
            Trending
          </Badge>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors">
          {niche.name}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {niche.description}
        </p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <FileText className="w-3 h-3" />
            {niche.reviewCount.toLocaleString()} reviews
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {niche.followerCount.toLocaleString()}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default NicheCard;
