'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function DashboardPage() {
  const { isAuthenticated, username, logout, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Welcome back, {username}!
            </p>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className="text-destructive hover:bg-destructive/10"
          >
            Logout
          </Button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-0 shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer">
            <h3 className="text-lg font-semibold text-foreground mb-2">Setup Completed</h3>
            <p className="text-muted-foreground text-sm">
              Your customer setup is complete and ready to use.
            </p>
          </Card>

          <Card className="border-0 shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer">
            <h3 className="text-lg font-semibold text-foreground mb-2">User Management</h3>
            <p className="text-muted-foreground text-sm">
              Manage users, customers, and roles.
            </p>
          </Card>

          <Card className="border-0 shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer">
            <h3 className="text-lg font-semibold text-foreground mb-2">Settings</h3>
            <p className="text-muted-foreground text-sm">
              Configure system settings and preferences.
            </p>
          </Card>
        </div>

        {/* Main Content */}
        <Card className="border-0 shadow-xl">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">
              System Status
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div>
                  <p className="font-semibold text-foreground">Setup Status</p>
                  <p className="text-sm text-muted-foreground">
                    All setup steps completed successfully
                  </p>
                </div>
                <span className="text-green-600 font-bold text-lg">✓</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div>
                  <p className="font-semibold text-foreground">System Ready</p>
                  <p className="text-sm text-muted-foreground">
                    Your Baynat Smart Systems instance is ready to use
                  </p>
                </div>
                <span className="text-blue-600 font-bold text-lg">●</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            Baynat Smart Systems © 2024. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
