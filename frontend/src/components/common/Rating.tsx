import React, { useState, useCallback } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export const Rating: React.FC<RatingProps> = ({
  value,
  onChange,
  readonly = false,
  size = 'md',
  showValue = false,
  className,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const handleClick = useCallback((rating: number) => {
    if (!readonly && onChange) {
      onChange(rating);
    }
  }, [readonly, onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, rating: number) => {
    if (!readonly && onChange) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onChange(rating);
      }
    }
  }, [readonly, onChange]);

  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div 
      className={cn('flex items-center gap-1', className)}
      role="group"
      aria-label={`Rating: ${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((rating) => (
        <button
          key={rating}
          type="button"
          onClick={() => handleClick(rating)}
          onKeyDown={(e) => handleKeyDown(e, rating)}
          onMouseEnter={() => !readonly && setHoverValue(rating)}
          onMouseLeave={() => setHoverValue(null)}
          disabled={readonly}
          className={cn(
            'transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded',
            !readonly && 'hover:scale-110 cursor-pointer',
            readonly && 'cursor-default'
          )}
          aria-label={`${rating} star${rating !== 1 ? 's' : ''}`}
          aria-pressed={rating <= value}
        >
          <Star
            className={cn(
              sizeClasses[size],
              'transition-colors',
              rating <= displayValue
                ? 'fill-yellow-400 text-yellow-400'
                : 'fill-transparent text-gray-300 dark:text-gray-600'
            )}
          />
        </button>
      ))}
      {showValue && (
        <span className="ml-2 text-sm font-medium text-muted-foreground">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default Rating;
