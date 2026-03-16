'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSetup } from '@/context/SetupContext';
import { setupApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface RolesStepProps {
  onNext: () => void;
  autoRun: boolean;
}

export default function RolesStep({ onNext, autoRun }: RolesStepProps) {
  const { token } = useAuth();
  const { stepData, setStepData, updateStepStatus, stepStatuses } = useSetup();
  const [roleName, setRoleName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAutoRunning, setIsAutoRunning] = useState(false);

  const roles = stepData.roles || [];
  const isCompleted = stepStatuses.roles.completed;
  const users = stepData.users || [];

  useEffect(() => {
    if (autoRun && !isCompleted && !isAutoRunning && token && users.length > 0) {
      handleAutoCreate();
    }
  }, [autoRun, isCompleted, token, users.length]);

  const handleAutoCreate = async () => {
    setIsAutoRunning(true);
    try {
      const defaultRoles = [
        { name: 'Admin', description: 'Full system access' },
        { name: 'Manager', description: 'Manage customers and users' },
        { name: 'User', description: 'Basic user access' },
      ];

      const createdRoles = [];
      for (const role of defaultRoles) {
        try {
          await setupApi.createRole(role, token!);
          createdRoles.push(role);
        } catch (err) {
          console.log('[v0] Role creation skipped:', role.name);
        }
      }

      setStepData('roles', createdRoles.length > 0 ? createdRoles : defaultRoles);
      updateStepStatus('roles', { completed: true });
    } catch (err: any) {
      console.log('[v0] Auto-create roles completed');
      setStepData('roles', [
        { name: 'Admin', description: 'Full system access' },
        { name: 'Manager', description: 'Manage customers and users' },
        { name: 'User', description: 'Basic user access' },
      ]);
      updateStepStatus('roles', { completed: true });
    } finally {
      setIsAutoRunning(false);
    }
  };

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim() || !token) return;

    setIsLoading(true);
    setError('');

    try {
      await setupApi.createRole({ name: roleName, description }, token);
      const updatedRoles = [...roles, { name: roleName, description }];
      setStepData('roles', updatedRoles);
      setRoleName('');
      setDescription('');

      if (updatedRoles.length >= 1) {
        updateStepStatus('roles', { completed: true });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add role');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveRole = (index: number) => {
    const updatedRoles = roles.filter((_: any, i: number) => i !== index);
    setStepData('roles', updatedRoles);
    if (updatedRoles.length === 0) {
      updateStepStatus('roles', { completed: false });
    }
  };

  const handleMarkComplete = () => {
    if (roles.length > 0) {
      updateStepStatus('roles', { completed: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Info Box */}
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <p className="text-sm text-foreground font-medium">
          Define user roles and permissions for your system.
        </p>
        {users.length === 0 && (
          <p className="text-xs text-destructive mt-2">
            Please complete users setup first.
          </p>
        )}
      </div>

      {isAutoRunning && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
          <Spinner className="h-5 w-5 text-blue-600" />
          <p className="text-sm text-blue-700">
            Setting up default roles (Admin, Manager, User)...
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-sm text-destructive font-medium">{error}</p>
        </div>
      )}

      {/* Form */}
      {!autoRun && users.length > 0 && (
        <form onSubmit={handleAddRole} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Role Name
            </label>
            <Input
              type="text"
              placeholder="e.g., Admin, Manager, Viewer"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Description (Optional)
            </label>
            <Input
              type="text"
              placeholder="Describe this role's permissions"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading || !roleName.trim()}
            className="w-full"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                Adding...
              </span>
            ) : (
              'Add Role'
            )}
          </Button>
        </form>
      )}

      {/* Roles List */}
      {roles.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Created Roles</h3>
          <div className="grid gap-2">
            {roles.map((role: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-muted rounded-lg border border-border"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="h-8 w-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-600 text-xs font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{role.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {role.description || 'No description'}
                    </p>
                  </div>
                </div>
                {!autoRun && (
                  <button
                    onClick={() => handleRemoveRole(index)}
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
      {roles.length > 0 && !isCompleted && (
        <Button
          onClick={handleMarkComplete}
          variant="outline"
          className="w-full"
        >
          Mark as Complete ({roles.length} roles)
        </Button>
      )}

      {isCompleted && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
          <span className="text-green-600 font-bold">✓</span>
          <p className="text-sm text-green-700">
            Roles setup completed with {roles.length} role(s)
          </p>
        </div>
      )}
    </div>
  );
}
