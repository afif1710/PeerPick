import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, MapPin, Link as LinkIcon, Settings, 
  UserPlus, UserMinus, CheckCircle, Edit2, AlertTriangle, Mail, X, Save
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import ReviewCard from '@/components/common/ReviewCard';
import { useAuthStore, useUIStore } from '@/store';
import { allReviews } from '@/data/seed';
import { formatDistanceToNow } from 'date-fns';
import { apiClient } from '@/lib/api';
import { User } from '@/types/api';
import { useToast } from '@/components/ui/use-toast';

const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user: currentUser } = useAuthStore();
  const { openAuthModal } = useUIStore();
  const { toast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  
  // Edit profile state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [saving, setSaving] = useState(false);

  // [EMAIL_VERIFICATION] Fetch user profile from API
  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const userData = await apiClient.getUserProfile(id);
        setUser(userData);
      } catch (err: any) {
        console.error('Failed to fetch user:', err);
        setError(err.message || 'User not found');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  const isOwnProfile = currentUser?.id === id;

  // Get user's reviews (still using seed data for now)
  const userReviews = allReviews.filter(r => r.author.id === id);

  const handleFollow = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setIsFollowing(!isFollowing);
  };

  // [EMAIL_VERIFICATION] Handle resend verification
  const handleResendVerification = async () => {
    setResending(true);
    try {
      await apiClient.resendVerification();
      toast({
        title: 'Verification email sent!',
        description: 'Please check your inbox.',
      });
    } catch (err: any) {
      toast({
        title: 'Failed to resend',
        description: err.message || 'Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setResending(false);
    }
  };

  // Handle starting edit mode
  const handleStartEdit = () => {
    if (user) {
      setEditName(user.name);
      setEditBio(user.bio || '');
      setIsEditing(true);
    }
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditName('');
    setEditBio('');
  };

  // Handle save profile
  const handleSaveProfile = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const updatedUser = await apiClient.updateProfile({
        name: editName,
        bio: editBio,
      });
      setUser(updatedUser);
      setIsEditing(false);
      toast({
        title: 'Profile updated!',
        description: 'Your changes have been saved.',
      });
    } catch (err: any) {
      toast({
        title: 'Failed to update',
        description: err.detail || err.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="container py-8">
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-8">
          <div className="h-32 md:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-accent/20" />
          <div className="px-6 pb-6">
            <div className="flex flex-col md:flex-row md:items-end gap-4 -mt-12 md:-mt-16">
              <Skeleton className="w-24 h-24 md:w-32 md:h-32 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">User not found</h1>
        <p className="text-muted-foreground mb-8">
          The user you're looking for doesn't exist.
        </p>
        <Link to="/">
          <Button>Go Home</Button>
        </Link>
      </main>
    );
  }

  const joinDate = formatDistanceToNow(new Date(user.createdAt), { addSuffix: true });

  return (
    <main className="container py-8">
      {/* Profile Header */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden mb-8">
        {/* Cover */}
        <div className="h-32 md:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-accent/20" />
      {/* [EMAIL_VERIFICATION] Email not verified banner */}
      {isOwnProfile && user && !user.verified && (
        <Alert className="mx-6 mt-4 border-amber-500/50 bg-amber-500/10">
          <Mail className="h-4 w-4 text-amber-500" />
          <AlertDescription className="flex items-center justify-between">
            <span>Your email is not verified. Please check your inbox or click to resend.</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleResendVerification}
              disabled={resending}
            >
              {resending ? 'Sending...' : 'Resend Verification'}
            </Button>
          </AlertDescription>
        </Alert>
      )}
        
        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-end gap-4 -mt-12 md:-mt-16">
            <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-background">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="text-2xl">{user.name[0]}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold">{user.name}</h1>
                    {user.verified && (
                      <CheckCircle className="w-5 h-5 text-blue-500" />
                    )}
                    {user.role !== 'user' && (
                      <Badge variant="secondary" className="capitalize">
                        {user.role}
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">@{user.name.toLowerCase().replace(' ', '')}</p>
                </div>
                
                <div className="flex gap-2">
                  {isOwnProfile ? (
                    <>
                      {!isEditing ? (
                        <Button 
                          variant="outline"
                          onClick={handleStartEdit}
                          disabled={!user.verified}
                          title={!user.verified ? 'Verify your email to edit profile' : 'Edit profile'}
                        >
                          <Edit2 className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      ) : (
                        <>
                          <Button variant="outline" onClick={handleCancelEdit} disabled={saving}>
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={handleSaveProfile} disabled={saving}>
                            <Save className="w-4 h-4 mr-2" />
                            {saving ? 'Saving...' : 'Save'}
                          </Button>
                        </>
                      )}
                    </>
                  ) : (
                    <Button
                      variant={isFollowing ? 'outline' : 'default'}
                      onClick={handleFollow}
                    >
                      {isFollowing ? (
                        <>
                          <UserMinus className="w-4 h-4 mr-2" />
                          Unfollow
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4 mr-2" />
                          Follow
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Edit Profile Form (shown when editing) */}
          {isEditing && isOwnProfile && (
            <div className="mt-6 p-4 border border-border rounded-lg bg-muted/30">
              <h3 className="font-semibold mb-4">Edit Profile</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="editName">Name</Label>
                  <Input
                    id="editName"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="editBio">Bio</Label>
                  <Textarea
                    id="editBio"
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bio (shown when not editing) */}
          {!isEditing && user.bio && (
            <p className="mt-4 text-muted-foreground max-w-2xl">{user.bio}</p>
          )}

          {/* Meta */}
          <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              Joined {joinDate}
            </span>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mt-6">
            <div>
              <span className="font-bold text-lg">{user.reviewCount}</span>
              <span className="text-muted-foreground ml-1">reviews</span>
            </div>
            <div>
              <span className="font-bold text-lg">{user.followerCount.toLocaleString()}</span>
              <span className="text-muted-foreground ml-1">followers</span>
            </div>
            <div>
              <span className="font-bold text-lg">{user.followingCount}</span>
              <span className="text-muted-foreground ml-1">following</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="reviews">
        <TabsList className="mb-6">
          <TabsTrigger value="reviews">
            Reviews ({userReviews.length})
          </TabsTrigger>
          <TabsTrigger value="likes">
            Likes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reviews">
          {userReviews.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {userReviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-muted/30 rounded-xl">
              <p className="text-lg text-muted-foreground mb-2">No reviews yet</p>
              {isOwnProfile && (
                <p className="text-sm text-muted-foreground">
                  Share your first review with the community!
                </p>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="likes">
          <div className="text-center py-16 bg-muted/30 rounded-xl">
            <p className="text-muted-foreground">Liked reviews will appear here</p>
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default ProfilePage;
