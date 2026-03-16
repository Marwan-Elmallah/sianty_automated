'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useSetup } from '@/context/SetupContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function SuccessPage() {
  const { logout } = useAuth();
  const { stepData, resetSetup, getSetupSummary } = useSetup();
  const router = useRouter();

  const summary = getSetupSummary();

  const handleDashboard = () => {
    router.push('/dashboard');
  };

  const handleStartOver = () => {
    resetSetup();
    router.push('/setup');
  };

  const handleDownloadReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      summary: summary,
      details: stepData,
    };
    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' +
        encodeURIComponent(JSON.stringify(report, null, 2))
    );
    element.setAttribute('download', 'setup-report.json');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-primary/10 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-6">
            <span className="text-4xl font-bold text-green-600">✓</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Setup Complete!
          </h1>
          <p className="text-lg text-muted-foreground">
            Your Baynat Smart Systems customer setup has been successfully configured.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {summary.map((item) => (
            <Card key={item.step} className="border-0 shadow-lg overflow-hidden">
              <div className="p-6 text-center bg-gradient-to-br from-primary/10 to-accent/10">
                <p className="text-3xl font-bold text-primary mb-2">
                  {item.count}
                </p>
                <p className="text-sm font-medium text-foreground capitalize">
                  {item.step}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Details Section */}
        <Card className="border-0 shadow-xl mb-8">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">
              Setup Summary
            </h2>

            <div className="space-y-8">
              {/* Cities */}
              {stepData.cities && stepData.cities.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="text-green-600">✓</span> Cities ({stepData.cities.length})
                  </h3>
                  <div className="grid gap-2">
                    {stepData.cities.map((city: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 bg-muted rounded-lg border border-border flex items-center justify-between"
                      >
                        <span className="font-medium text-foreground">{city.name}</span>
                        <span className="text-xs text-muted-foreground">{city.code || 'No code'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Customers */}
              {stepData.customers && stepData.customers.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="text-green-600">✓</span> Customers ({stepData.customers.length})
                  </h3>
                  <div className="grid gap-2">
                    {stepData.customers.map((customer: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 bg-muted rounded-lg border border-border"
                      >
                        <p className="font-medium text-foreground">{customer.name}</p>
                        <p className="text-xs text-muted-foreground">{customer.email}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Users */}
              {stepData.users && stepData.users.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="text-green-600">✓</span> Users ({stepData.users.length})
                  </h3>
                  <div className="grid gap-2">
                    {stepData.users.map((user: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 bg-muted rounded-lg border border-border"
                      >
                        <p className="font-medium text-foreground">{user.fullName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Roles */}
              {stepData.roles && stepData.roles.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="text-green-600">✓</span> Roles ({stepData.roles.length})
                  </h3>
                  <div className="grid gap-2">
                    {stepData.roles.map((role: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 bg-muted rounded-lg border border-border"
                      >
                        <p className="font-medium text-foreground">{role.name}</p>
                        <p className="text-xs text-muted-foreground">{role.description || 'No description'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            onClick={handleDownloadReport}
            variant="outline"
            className="h-12"
          >
            Download Report
          </Button>
          <Button
            onClick={handleStartOver}
            variant="outline"
            className="h-12"
          >
            Start Over
          </Button>
          <Button
            onClick={handleDashboard}
            className="h-12 bg-primary hover:bg-primary/90"
          >
            Go to Dashboard
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            Setup completed at {new Date().toLocaleString()}
          </p>
          <button
            onClick={logout}
            className="text-xs text-destructive hover:text-destructive/80 mt-2 underline"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
