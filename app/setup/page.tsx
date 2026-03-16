'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useSetup } from '@/context/SetupContext';
import SetupWizard from '@/components/setup/SetupWizard';

export default function SetupPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const { isSetupComplete } = useSetup();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isSetupComplete) {
      router.push('/setup/success');
    }
  }, [isSetupComplete, router]);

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

  return <SetupWizard />;
}
