// frontend/src/app/register/page.tsx
'use client';

/**
 * Registration Page
 *
 * Employee registration. New accounts require boss approval before login.
 */
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

import { register as apiRegister } from '@/lib/api';
import { Loader2, CheckCircle, UserPlus, Clock, User, Check, X } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<string[]>([]);
  const [registered, setRegistered] = useState(false);
  const router = useRouter();

  // Password validation requirements
  const checkPasswordStrength = (password: string): string[] => {
    const checks: string[] = [];
    if (password.length < 8) checks.push('At least 8 characters');
    if (!/[A-Z]/.test(password)) checks.push('One uppercase letter');
    if (!/[a-z]/.test(password)) checks.push('One lowercase letter');
    if (!/[0-9]/.test(password)) checks.push('One digit');
    if (!/[^A-Za-z0-9]/.test(password)) checks.push('One special character (!@#$%)');
    return checks;
  };

  useEffect(() => {
    setPasswordStrength(checkPasswordStrength(formData.password));
  }, [formData.password]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const validateForm = (): boolean => {
    if (!formData.username.trim()) {
      setError('Username is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (passwordStrength.length > 0) {
      setError('Password does not meet all requirements');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setError('');
    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      // Public registration always creates employee accounts (pending approval)
      await apiRegister({ ...registerData, role: 'employee' });
      setRegistered(true);
    } catch (err: any) {
      const message = err.response?.data?.detail ||
                      err.response?.data?.username?.[0] ||
                      err.response?.data?.email?.[0] ||
                      'Registration failed. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // Success state — account created, pending approval
  if (registered) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 dark:from-background dark:to-background p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-300" aria-hidden="true" />
            </div>
            <CardTitle className="text-2xl">Registration Successful!</CardTitle>
            <CardDescription>
              Your account has been created
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-amber-50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900 rounded-lg">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-300 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-amber-800 dark:text-amber-200">Pending Approval</p>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    Your account is awaiting approval from a manager. You will not be able to log in until your account is approved.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-sm text-card-foreground space-y-2">
              <p><strong>What happens next?</strong></p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>A manager will review your registration</li>
                <li>You will receive an email once approved</li>
                <li>You can then log in with your credentials</li>
              </ul>
            </div>

            <Button
              className="w-full"
              onClick={() => router.push('/login')}
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 dark:from-background dark:to-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-6 h-6 text-primary" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">Create Account</CardTitle>
          <CardDescription>
            Register as an employee
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Info Banner */}
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <p className="text-sm text-primary/90 flex items-start gap-2">
                <User className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  You are registering as an <strong>Employee</strong>. New accounts require manager approval before you can log in.
                </span>
              </p>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name</Label>
                <Input
                  id="first_name"
                  name="first_name"
                  placeholder="John"
                  value={formData.first_name}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name</Label>
                <Input
                  id="last_name"
                  name="last_name"
                  placeholder="Doe"
                  value={formData.last_name}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Username */}
            <div className="space-y-2">
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                name="username"
                placeholder="johndoe"
                value={formData.username}
                onChange={handleChange}
                required
                aria-invalid={!!error}
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                aria-invalid={!!error}
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                aria-invalid={!!error}
              />
              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="text-xs space-y-1 mt-2">
                  <p className="font-medium text-card-foreground">Password requirements:</p>
                  <ul className="space-y-1">
                    {[
                      { text: 'At least 8 characters', check: formData.password.length >= 8 },
                      { text: 'One uppercase letter', check: /[A-Z]/.test(formData.password) },
                      { text: 'One lowercase letter', check: /[a-z]/.test(formData.password) },
                      { text: 'One digit', check: /[0-9]/.test(formData.password) },
                      { text: 'One special character (!@#$%)', check: /[^A-Za-z0-9]/.test(formData.password) },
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
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                aria-invalid={!!error}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2">
                <UserPlus className="w-4 h-4 text-destructive mt-0.5 shrink-0" aria-hidden="true" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          {/* Login Link */}
          <p className="text-center mt-6 text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-primary hover:underline font-medium focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
