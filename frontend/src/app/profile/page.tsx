'use client';

/**
 * Profile Page
 * 
 * Allows users to view and edit their personal details,
 * upload profile picture, and change their password.
 */
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfile, changePassword, uploadAvatar, deleteAvatar, User } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Loader2,
  Save,
  User as UserIcon,
  Lock,
  ArrowLeft,
  CheckCircle,
  Eye,
  EyeOff,
  Camera,
  Trash2,
  Upload,
  Check,
  X,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, logout, refreshUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
  });
  
  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  
  const [showPassword, setShowPassword] = useState({
    old: false,
    new: false,
    confirm: false,
  });
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  // Load user data
  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
      });
      // Add cache-busting to avatar URL so browser always fetches latest
      if (user.avatar_url) {
        const baseUrl = user.avatar_url.split('?')[0];
        setPreviewAvatar(`${baseUrl}?t=${Date.now()}`);
      } else {
        setPreviewAvatar(null);
      }
    }
  }, [user]);

  // Password validation
  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    if (password.length < 8) errors.push('At least 8 characters');
    if (!/[A-Z]/.test(password)) errors.push('One uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('One lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('One digit');
    if (!/[^A-Za-z0-9]/.test(password)) errors.push('One special character (!@#$%)');
    return errors;
  };

  useEffect(() => {
    setPasswordErrors(validatePassword(passwordData.new_password));
  }, [passwordData.new_password]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setError('');
    setMessage('');
    
    try {
      await updateProfile(formData);
      await refreshUser();
      setMessage('Profile updated successfully!');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (passwordData.new_password !== passwordData.confirm_password) {
      setError('New passwords do not match');
      return;
    }
    
    if (passwordErrors.length > 0) {
      setError('Please fix password requirements');
      return;
    }
    
    setIsChangingPassword(true);
    
    try {
      await changePassword({
        old_password: passwordData.old_password,
        new_password: passwordData.new_password,
      });
      setMessage('Password changed successfully! Please log in again.');
      setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
      setTimeout(() => logout(), 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload an image file (jpg, png, gif, webp)');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Avatar file size must be less than 2MB');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewAvatar(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload
    setIsUploadingAvatar(true);
    setError('');
    setMessage('');

    try {
      const updatedUser = await uploadAvatar(file);
      await refreshUser();
      // Update preview with the new avatar URL from response
      // Add cache-busting query param so browser fetches the new image
      if (updatedUser.avatar_url) {
        const cacheBustedUrl = `${updatedUser.avatar_url}?t=${Date.now()}`;
        setPreviewAvatar(cacheBustedUrl);
      }
      setMessage('Avatar updated successfully!');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upload avatar');
      setPreviewAvatar(user?.avatar_url || null);
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteAvatar = () => {
    setConfirmDialog({
      open: true,
      title: 'Remove Profile Picture',
      description: 'Are you sure you want to remove your profile picture? This action cannot be undone.',
      onConfirm: async () => {
        setIsUploadingAvatar(true);
        setError('');
        setMessage('');

        try {
          await deleteAvatar();
          await refreshUser();
          setPreviewAvatar(null);
          setMessage('Avatar removed successfully!');
        } catch (err: any) {
          setError(err.response?.data?.error || 'Failed to remove avatar');
        } finally {
          setIsUploadingAvatar(false);
          setConfirmDialog((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/40">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Header */}
      <header className="bg-background border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/dashboard" className="flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">SEO Team CRM</span>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Page Title */}
          <div className="text-center">
            <h1 className="text-2xl font-bold text-card-foreground">My Profile</h1>
            <p className="text-muted-foreground">@{user.username} • {user.role_display}</p>
          </div>

          {/* Messages */}
          {message && (
            <Alert className="bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-900">
              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-green-700 dark:text-green-300">{message}</AlertDescription>
            </Alert>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Avatar Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <Camera className="w-5 h-5" aria-hidden="true" />
                Profile Picture
              </CardTitle>
              <CardDescription>
                Upload a profile picture (max 2MB, jpg/png/gif/webp)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-4">
                {/* Avatar Display */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleAvatarClick}
                    disabled={isUploadingAvatar}
                    className="relative w-32 h-32 cursor-pointer rounded-full overflow-hidden ring-4 ring-border hover:ring-primary/30 transition-all bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label="Change profile picture"
                  >
                    {previewAvatar ? (
                      <img
                        src={previewAvatar}
                        alt={user.username}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-3xl font-medium">
                        {user.username?.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </button>

                  {/* Upload Overlay */}
                  <button
                    type="button"
                    onClick={handleAvatarClick}
                    disabled={isUploadingAvatar}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 hover:opacity-100 transition-opacity focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label="Upload profile picture"
                  >
                    <Camera className="w-8 h-8 text-white" aria-hidden="true" />
                  </button>

                  {/* Loading Spinner */}
                  {isUploadingAvatar && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                      <Loader2 className="w-8 h-8 text-white animate-spin" aria-hidden="true" />
                    </div>
                  )}
                </div>

                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAvatarClick}
                    disabled={isUploadingAvatar}
                    className="gap-2"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    Upload New
                  </Button>

                  {previewAvatar && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleDeleteAvatar}
                      disabled={isUploadingAvatar}
                      className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <UserIcon className="w-5 h-5" aria-hidden="true" />
                Personal Information
              </CardTitle>
              <CardDescription>
                Update your personal details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      value={formData.first_name}
                      onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      value={formData.last_name}
                      onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={user.username}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">Username cannot be changed</p>
                </div>

                <Button type="submit" disabled={isUpdating} className="gap-2">
                  {isUpdating ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="w-4 h-4" aria-hidden="true" /> Save Changes</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <Lock className="w-5 h-5" aria-hidden="true" />
                Change Password
              </CardTitle>
              <CardDescription>
                Update your password
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="old_password">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="old_password"
                      type={showPassword.old ? 'text' : 'password'}
                      value={passwordData.old_password}
                      onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                      placeholder="Enter current password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword({ ...showPassword, old: !showPassword.old })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring rounded p-1"
                      aria-label={showPassword.old ? 'Hide current password' : 'Show current password'}
                    >
                      {showPassword.old ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new_password">New Password</Label>
                  <div className="relative">
                    <Input
                      id="new_password"
                      type={showPassword.new ? 'text' : 'password'}
                      value={passwordData.new_password}
                      onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                      placeholder="Enter new password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring rounded p-1"
                      aria-label={showPassword.new ? 'Hide new password' : 'Show new password'}
                    >
                      {showPassword.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Password Requirements */}
                {passwordData.new_password && (
                  <div className="text-sm space-y-1">
                    <p className="font-medium text-card-foreground">Password requirements:</p>
                    <ul className="space-y-1">
                      {[
                        { text: 'At least 8 characters', check: passwordData.new_password.length >= 8 },
                        { text: 'One uppercase letter', check: /[A-Z]/.test(passwordData.new_password) },
                        { text: 'One lowercase letter', check: /[a-z]/.test(passwordData.new_password) },
                        { text: 'One digit', check: /[0-9]/.test(passwordData.new_password) },
                        { text: 'One special character (!@#$%)', check: /[^A-Za-z0-9]/.test(passwordData.new_password) },
                      ].map((req, i) => (
                        <li
                          key={i}
                          className={`flex items-center gap-2 ${
                            req.check ? 'text-green-600' : 'text-muted-foreground'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${
                            req.check ? 'bg-green-100 text-green-700' : 'bg-muted'
                          }`}>
                            {req.check ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                          </span>
                          {req.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="confirm_password">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirm_password"
                      type={showPassword.confirm ? 'text' : 'password'}
                      value={passwordData.confirm_password}
                      onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                      placeholder="Confirm new password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring rounded p-1"
                      aria-label={showPassword.confirm ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showPassword.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isChangingPassword}
                  variant="outline"
                  className="gap-2"
                >
                  {isChangingPassword ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Changing...</>
                  ) : (
                    <><Lock className="w-4 h-4" aria-hidden="true" /> Change Password</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        destructive
        confirmLabel="Remove"
        onConfirm={confirmDialog.onConfirm}
      />
    </div>
  );
}
