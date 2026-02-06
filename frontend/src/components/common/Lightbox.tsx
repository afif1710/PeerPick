import React, { useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store';
import { cn } from '@/lib/utils';

export const Lightbox: React.FC = () => {
  const { 
    lightboxOpen, 
    lightboxImages, 
    lightboxIndex, 
    closeLightbox, 
    setLightboxIndex 
  } = useUIStore();

  const handlePrev = useCallback(() => {
    setLightboxIndex(
      lightboxIndex > 0 ? lightboxIndex - 1 : lightboxImages.length - 1
    );
  }, [lightboxIndex, lightboxImages.length, setLightboxIndex]);

  const handleNext = useCallback(() => {
    setLightboxIndex(
      lightboxIndex < lightboxImages.length - 1 ? lightboxIndex + 1 : 0
    );
  }, [lightboxIndex, lightboxImages.length, setLightboxIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      
      switch (e.key) {
        case 'Escape':
          closeLightbox();
          break;
        case 'ArrowLeft':
          handlePrev();
          break;
        case 'ArrowRight':
          handleNext();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, closeLightbox, handlePrev, handleNext]);

  // Prevent body scroll when open
  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightboxOpen]);

  if (!lightboxOpen || lightboxImages.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
      onClick={closeLightbox}
      role="dialog"
      aria-modal="true"
      aria-label="Image lightbox"
    >
      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 text-white hover:bg-white/10 z-10"
        onClick={closeLightbox}
        aria-label="Close lightbox"
      >
        <X className="w-6 h-6" />
      </Button>

      {/* Navigation */}
      {lightboxImages.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 z-10"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
          >
            <ChevronLeft className="w-8 h-8" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 z-10"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
          >
            <ChevronRight className="w-8 h-8" />
          </Button>
        </>
      )}

      {/* Image */}
      <div
        className="max-w-[90vw] max-h-[90vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={lightboxImages[lightboxIndex]}
          alt={`Image ${lightboxIndex + 1} of ${lightboxImages.length}`}
          className="max-w-full max-h-[90vh] object-contain"
        />
      </div>

      {/* Counter */}
      {lightboxImages.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm">
          {lightboxIndex + 1} / {lightboxImages.length}
        </div>
      )}

      {/* Thumbnails */}
      {lightboxImages.length > 1 && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-2">
          {lightboxImages.map((img, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(i);
              }}
              className={cn(
                'w-12 h-12 rounded overflow-hidden border-2 transition-all',
                i === lightboxIndex 
                  ? 'border-white opacity-100' 
                  : 'border-transparent opacity-50 hover:opacity-75'
              )}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Lightbox;
