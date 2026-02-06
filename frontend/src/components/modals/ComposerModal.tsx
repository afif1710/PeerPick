import React, { useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  X, Image, Video, Loader2, Plus, GripVertical, 
  Trash2, ExternalLink, AlertCircle 
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Rating from '@/components/common/Rating';
import { useUIStore, useAuthStore } from '@/store';
import { useCreateReview, useNiches } from '@/hooks/useApi';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const reviewSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters').max(100, 'Title too long'),
  body: z.string().min(50, 'Review must be at least 50 characters').max(5000, 'Review too long'),
  rating: z.number().min(1, 'Please select a rating').max(5),
  nicheId: z.string().min(1, 'Please select a niche'),
  videoUrl: z.string().optional(),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  progress: number;
  uploaded: boolean;
  publicUrl?: string;
}

const parseVideoUrl = (url: string): { provider: 'youtube' | 'vimeo'; videoId: string } | null => {
  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) {
    return { provider: 'youtube', videoId: ytMatch[1] };
  }
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return { provider: 'vimeo', videoId: vimeoMatch[1] };
  }
  return null;
};

export const ComposerModal: React.FC = () => {
  const { toast } = useToast();
  const { composerOpen, closeComposer, openAuthModal } = useUIStore();
  const { isAuthenticated } = useAuthStore();
  const { data: nichesData } = useNiches({ limit: 50 });
  const createReviewMutation = useCreateReview();

  const [images, setImages] = useState<UploadedImage[]>([]);
  const [nicheSearch, setNicheSearch] = useState('');
  const [showSuggestNiche, setShowSuggestNiche] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      title: '',
      body: '',
      rating: 0,
      nicheId: '',
      videoUrl: '',
    },
  });

  const videoUrl = form.watch('videoUrl');
  const parsedVideo = videoUrl ? parseVideoUrl(videoUrl) : null;

  const filteredNiches = nichesData?.data.filter(n => 
    n.name.toLowerCase().includes(nicheSearch.toLowerCase())
  ) || [];

  const handleImageSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 6) {
      toast({
        title: 'Too many images',
        description: 'You can upload a maximum of 6 images',
        variant: 'destructive',
      });
      return;
    }

    const newImages: UploadedImage[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      uploaded: false,
    }));

    setImages(prev => [...prev, ...newImages]);

    // Simulate upload progress
    newImages.forEach(img => {
      const interval = setInterval(() => {
        setImages(prev => prev.map(i => {
          if (i.id === img.id && i.progress < 100) {
            const newProgress = Math.min(i.progress + 10, 100);
            return {
              ...i,
              progress: newProgress,
              uploaded: newProgress === 100,
              publicUrl: newProgress === 100 ? i.preview : undefined,
            };
          }
          return i;
        }));
      }, 200);

      setTimeout(() => clearInterval(interval), 2500);
    });

    e.target.value = '';
  }, [images.length, toast]);

  const removeImage = (id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.preview);
      return prev.filter(i => i.id !== id);
    });
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    setImages(prev => {
      const newImages = [...prev];
      const [dragged] = newImages.splice(draggedIndex, 1);
      newImages.splice(index, 0, dragged);
      return newImages;
    });
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const onSubmit = async (data: ReviewFormData) => {
    if (!isAuthenticated) {
      closeComposer();
      openAuthModal('login');
      return;
    }

    try {
      const reviewData = {
        ...data,
        images: images.filter(i => i.uploaded).map(i => i.publicUrl!),
        video: parsedVideo ? {
          provider: parsedVideo.provider,
          videoId: parsedVideo.videoId,
          url: data.videoUrl!,
        } : undefined,
      };

      await createReviewMutation.mutateAsync(reviewData);
      
      toast({
        title: 'Review published!',
        description: 'Your review has been submitted successfully.',
      });
      
      closeComposer();
      form.reset();
      setImages([]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to publish review. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const bodyLength = form.watch('body')?.length || 0;

  return (
    <Dialog open={composerOpen} onOpenChange={(open) => !open && closeComposer()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Write a Review</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Niche Selection */}
          <div className="space-y-2">
            <Label htmlFor="niche">Niche *</Label>
            <Controller
              name="nicheId"
              control={form.control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a niche" />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="p-2">
                      <Input
                        placeholder="Search niches..."
                        value={nicheSearch}
                        onChange={(e) => setNicheSearch(e.target.value)}
                        className="mb-2"
                      />
                    </div>
                    {filteredNiches.map(niche => (
                      <SelectItem key={niche.id} value={niche.id}>
                        {niche.name}
                      </SelectItem>
                    ))}
                    {filteredNiches.length === 0 && (
                      <div className="p-2 text-center">
                        <p className="text-sm text-muted-foreground mb-2">
                          No niches found
                        </p>
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={() => setShowSuggestNiche(true)}
                        >
                          Suggest a new niche
                        </Button>
                      </div>
                    )}
                  </SelectContent>
                </Select>
              )}
            />
            {form.formState.errors.nicheId && (
              <p className="text-sm text-destructive">
                {form.formState.errors.nicheId.message}
              </p>
            )}
          </div>

          {/* Rating */}
          <div className="space-y-2">
            <Label>Rating *</Label>
            <Controller
              name="rating"
              control={form.control}
              render={({ field }) => (
                <Rating
                  value={field.value}
                  onChange={field.onChange}
                  size="lg"
                />
              )}
            />
            {form.formState.errors.rating && (
              <p className="text-sm text-destructive">
                {form.formState.errors.rating.message}
              </p>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="Give your review a catchy title"
              {...form.register('title')}
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Body */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="body">Review *</Label>
              <span className={cn(
                'text-xs',
                bodyLength < 50 ? 'text-destructive' : 'text-muted-foreground'
              )}>
                {bodyLength}/5000
              </span>
            </div>
            <Textarea
              id="body"
              placeholder="Share your experience in detail. What did you like? What could be better?"
              rows={8}
              {...form.register('body')}
            />
            {form.formState.errors.body && (
              <p className="text-sm text-destructive">
                {form.formState.errors.body.message}
              </p>
            )}
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Images (up to 6)</Label>
            <div className="grid grid-cols-3 gap-3">
              {images.map((img, index) => (
                <div
                  key={img.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    'relative aspect-square rounded-lg overflow-hidden border-2 border-border',
                    'cursor-grab active:cursor-grabbing',
                    draggedIndex === index && 'opacity-50'
                  )}
                >
                  <img
                    src={img.preview}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  {!img.uploaded && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Progress value={img.progress} className="w-3/4" />
                    </div>
                  )}
                  <div className="absolute top-1 left-1">
                    <GripVertical className="w-4 h-4 text-white drop-shadow" />
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6"
                    onClick={() => removeImage(img.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              {images.length < 6 && (
                <label className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center cursor-pointer transition-colors">
                  <Image className="w-8 h-8 text-muted-foreground mb-2" />
                  <span className="text-xs text-muted-foreground">Add Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Video URL */}
          <div className="space-y-2">
            <Label htmlFor="videoUrl">Video URL (YouTube or Vimeo)</Label>
            <div className="relative">
              <Video className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="videoUrl"
                placeholder="https://youtube.com/watch?v=..."
                className="pl-10"
                {...form.register('videoUrl')}
              />
            </div>
            {videoUrl && !parsedVideo && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please enter a valid YouTube or Vimeo URL
                </AlertDescription>
              </Alert>
            )}
            {parsedVideo && (
              <div className="rounded-lg overflow-hidden border border-border">
                {parsedVideo.provider === 'youtube' ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${parsedVideo.videoId}`}
                    className="w-full aspect-video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <iframe
                    src={`https://player.vimeo.com/video/${parsedVideo.videoId}`}
                    className="w-full aspect-video"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
            )}
          </div>

          {/* Suggest Niche */}
          {showSuggestNiche && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <p className="mb-2">Can't find your niche? Suggest a new one!</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toast({
                      title: 'Niche suggestion',
                      description: 'Your suggestion has been submitted for review.',
                    });
                    setShowSuggestNiche(false);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Suggest "{nicheSearch}"
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={closeComposer}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createReviewMutation.isPending || images.some(i => !i.uploaded)}
            >
              {createReviewMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Publish Review
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ComposerModal;
