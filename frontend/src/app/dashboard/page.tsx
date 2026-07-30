// frontend/src/app/dashboard/page.tsx
'use client';

/**
 * Dashboard Page
 * 
 * Main entry point for authenticated users.
 * Routes to appropriate dashboard based on user role (boss/employee).
 */
import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { BossDashboard } from '@/components/dashboard/BossDashboard';
import { EmployeeDashboard } from '@/components/dashboard/EmployeeDashboard';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { Button } from '@/components/ui/button';
import { Loader2, LogOut, Settings, Globe, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Dashboard() {
  const { user, logout, loading, isAuthenticated, isBoss, isEmployee } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Cache-bust avatar URL whenever user or avatar_url changes
  const avatarSrc = useMemo(() => {
    if (!user?.avatar_url) return null;
    const baseUrl = user.avatar_url.split('?')[0];
    return `${baseUrl}?t=${Date.now()}`;
  }, [user?.avatar_url]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/40">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render anything while redirecting
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/40 flex flex-col">
      {/* Header */}
      <header className="bg-background border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Brand */}
            <Link href="/dashboard" className="flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary-foreground" aria-hidden="true" />
              </div>
              <span className="font-semibold text-foreground hidden sm:inline">SEO Team CRM</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <NavLink href="/dashboard" icon={LayoutDashboard} label="Tasks" active={pathname === '/dashboard'} />
            </nav>

            {/* User Info */}
            <div className="flex items-center gap-2 sm:gap-4">
              <Link
                href="/profile"
                className="hidden sm:flex items-center gap-3 cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-lg p-2 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={user?.username}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="text-primary text-sm font-medium">
                      {user?.username?.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">
                    {user?.first_name
                      ? `${user.first_name} ${user.last_name}`.trim()
                      : user?.username}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {isBoss ? 'Boss' : 'Employee'}
                  </p>
                </div>
              </Link>

              <Link href="/profile" className="sm:hidden">
                <Button variant="ghost" size="icon-sm" aria-label="Profile settings">
                  <Settings className="w-4 h-4" />
                </Button>
              </Link>

              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="gap-2 text-muted-foreground hover:text-foreground"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isBoss && <BossDashboard />}
        {isEmployee && <EmployeeDashboard />}
      </main>

      {/* Chat Panel */}
      {user && <ChatPanel currentUser={user} />}

      {/* Footer */}
      <footer className="bg-background border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} SEO Team CRM. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function NavLink({ href, icon: Icon, label, active }: { href: string; icon: React.ElementType; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
        active
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
      }`}
      aria-current={active ? 'page' : undefined}
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
      {label}
    </Link>
  );
}
