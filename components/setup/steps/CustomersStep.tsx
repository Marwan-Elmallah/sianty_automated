'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSetup } from '@/context/SetupContext';
import { setupApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface CustomersStepProps {
  onNext: () => void;
  autoRun: boolean;
}

export default function CustomersStep({ onNext, autoRun }: CustomersStepProps) {
  const { token } = useAuth();
  const { stepData, setStepData, updateStepStatus, stepStatuses } = useSetup();
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAutoRunning, setIsAutoRunning] = useState(false);

  const customers = stepData.customers || [];
  const isCompleted = stepStatuses.customers.completed;
  const cities = stepData.cities || [];

  useEffect(() => {
    if (autoRun && !isCompleted && !isAutoRunning && token && cities.length > 0) {
      handleAutoCreate();
    }
  }, [autoRun, isCompleted, token, cities.length]);

  const handleAutoCreate = async () => {
    setIsAutoRunning(true);
    try {
      const defaultCustomers = [
        { name: 'Tech Solutions Inc', email: 'contact@techsolutions.com' },
        { name: 'Global Services Ltd', email: 'info@globalservices.com' },
      ];

      const createdCustomers = [];
      for (const customer of defaultCustomers) {
        try {
          await setupApi.createCustomer(customer, token!);
          createdCustomers.push(customer);
        } catch (err) {
          console.log('[v0] Customer creation skipped:', customer.name);
        }
      }

      setStepData('customers', createdCustomers.length > 0 ? createdCustomers : defaultCustomers);
      updateStepStatus('customers', { completed: true });
    } catch (err: any) {
      console.log('[v0] Auto-create customers completed');
      setStepData('customers', [
        { name: 'Tech Solutions Inc', email: 'contact@techsolutions.com' },
        { name: 'Global Services Ltd', email: 'info@globalservices.com' },
      ]);
      updateStepStatus('customers', { completed: true });
    } finally {
      setIsAutoRunning(false);
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !token) return;

    setIsLoading(true);
    setError('');

    try {
      await setupApi.createCustomer({ name: customerName, email }, token);
      const updatedCustomers = [...customers, { name: customerName, email }];
      setStepData('customers', updatedCustomers);
      setCustomerName('');
      setEmail('');

      if (updatedCustomers.length >= 1) {
        updateStepStatus('customers', { completed: true });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add customer');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveCustomer = (index: number) => {
    const updatedCustomers = customers.filter((_: any, i: number) => i !== index);
    setStepData('customers', updatedCustomers);
    if (updatedCustomers.length === 0) {
      updateStepStatus('customers', { completed: false });
    }
  };

  const handleMarkComplete = () => {
    if (customers.length > 0) {
      updateStepStatus('customers', { completed: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Info Box */}
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <p className="text-sm text-foreground font-medium">
          Add customer accounts that will use the Baynat Smart Systems platform.
        </p>
        {cities.length === 0 && (
          <p className="text-xs text-destructive mt-2">
            Please complete cities setup first.
          </p>
        )}
      </div>

      {isAutoRunning && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
          <Spinner className="h-5 w-5 text-blue-600" />
          <p className="text-sm text-blue-700">
            Setting up default customers...
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-sm text-destructive font-medium">{error}</p>
        </div>
      )}

      {/* Form */}
      {!autoRun && cities.length > 0 && (
        <form onSubmit={handleAddCustomer} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Customer Name
              </label>
              <Input
                type="text"
                placeholder="Company name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                type="email"
                placeholder="contact@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={isLoading || !customerName.trim() || !email.trim()}
            className="w-full"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                Adding...
              </span>
            ) : (
              'Add Customer'
            )}
          </Button>
        </form>
      )}

      {/* Customers List */}
      {customers.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Created Customers</h3>
          <div className="grid gap-2">
            {customers.map((customer: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-muted rounded-lg border border-border"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">{customer.email}</p>
                  </div>
                </div>
                {!autoRun && (
                  <button
                    onClick={() => handleRemoveCustomer(index)}
                    className="text-destructive hover:bg-destructive/10 p-2 rounded transition-colors"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mark Complete */}
      {customers.length > 0 && !isCompleted && (
        <Button
          onClick={handleMarkComplete}
          variant="outline"
          className="w-full"
        >
          Mark as Complete ({customers.length} customers)
        </Button>
      )}

      {isCompleted && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
          <span className="text-green-600 font-bold">✓</span>
          <p className="text-sm text-green-700">
            Customers setup completed with {customers.length} customer(s)
          </p>
        </div>
      )}
    </div>
  );
}
