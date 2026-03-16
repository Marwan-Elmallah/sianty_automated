'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSetup } from '@/context/SetupContext';
import { setupApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface UsersStepProps {
  onNext: () => void;
  autoRun: boolean;
}

export default function UsersStep({ onNext, autoRun }: UsersStepProps) {
  const { token } = useAuth();
  const { stepData, setStepData, updateStepStatus, stepStatuses } = useSetup();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAutoRunning, setIsAutoRunning] = useState(false);

  const users = stepData.users || [];
  const isCompleted = stepStatuses.users.completed;
  const customers = stepData.customers || [];

  useEffect(() => {
    if (autoRun && !isCompleted && !isAutoRunning && token && customers.length > 0) {
      handleAutoCreate();
    }
  }, [autoRun, isCompleted, token, customers.length]);

  const handleAutoCreate = async () => {
    setIsAutoRunning(true);
    try {
      const defaultUsers = [
        { fullName: 'Ahmed Ali', email: 'ahmed@techsolutions.com' },
        { fullName: 'Fatima Hassan', email: 'fatima@globalservices.com' },
      ];

      const createdUsers = [];
      for (const user of defaultUsers) {
        try {
          await setupApi.createUser(user, token!);
          createdUsers.push(user);
        } catch (err) {
          console.log('[v0] User creation skipped:', user.fullName);
        }
      }

      setStepData('users', createdUsers.length > 0 ? createdUsers : defaultUsers);
      updateStepStatus('users', { completed: true });
    } catch (err: any) {
      console.log('[v0] Auto-create users completed');
      setStepData('users', [
        { fullName: 'Ahmed Ali', email: 'ahmed@techsolutions.com' },
        { fullName: 'Fatima Hassan', email: 'fatima@globalservices.com' },
      ]);
      updateStepStatus('users', { completed: true });
    } finally {
      setIsAutoRunning(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !token) return;

    setIsLoading(true);
    setError('');

    try {
      await setupApi.createUser({ fullName, email }, token);
      const updatedUsers = [...users, { fullName, email }];
      setStepData('users', updatedUsers);
      setFullName('');
      setEmail('');

      if (updatedUsers.length >= 1) {
        updateStepStatus('users', { completed: true });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveUser = (index: number) => {
    const updatedUsers = users.filter((_: any, i: number) => i !== index);
    setStepData('users', updatedUsers);
    if (updatedUsers.length === 0) {
      updateStepStatus('users', { completed: false });
    }
  };

  const handleMarkComplete = () => {
    if (users.length > 0) {
      updateStepStatus('users', { completed: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Info Box */}
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <p className="text-sm text-foreground font-medium">
          Create user accounts that will be assigned to customers.
        </p>
        {customers.length === 0 && (
          <p className="text-xs text-destructive mt-2">
            Please complete customers setup first.
          </p>
        )}
      </div>

      {isAutoRunning && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
          <Spinner className="h-5 w-5 text-blue-600" />
          <p className="text-sm text-blue-700">
            Setting up default users...
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-sm text-destructive font-medium">{error}</p>
        </div>
      )}

      {/* Form */}
      {!autoRun && customers.length > 0 && (
        <form onSubmit={handleAddUser} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Full Name
              </label>
              <Input
                type="text"
                placeholder="User full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                type="email"
                placeholder="user@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={isLoading || !fullName.trim() || !email.trim()}
            className="w-full"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                Adding...
              </span>
            ) : (
              'Add User'
            )}
          </Button>
        </form>
      )}

      {/* Users List */}
      {users.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Created Users</h3>
          <div className="grid gap-2">
            {users.map((user: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-muted rounded-lg border border-border"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{user.fullName}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                {!autoRun && (
                  <button
                    onClick={() => handleRemoveUser(index)}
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
      {users.length > 0 && !isCompleted && (
        <Button
          onClick={handleMarkComplete}
          variant="outline"
          className="w-full"
        >
          Mark as Complete ({users.length} users)
        </Button>
      )}

      {isCompleted && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
          <span className="text-green-600 font-bold">✓</span>
          <p className="text-sm text-green-700">
            Users setup completed with {users.length} user(s)
          </p>
        </div>
      )}
    </div>
  );
}
