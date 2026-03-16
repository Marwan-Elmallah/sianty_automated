'use client';

import { useState } from 'react';
import { useSetup, type SetupStep } from '@/context/SetupContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import CitiesStep from './steps/CitiesStep';
import CustomersStep from './steps/CustomersStep';
import UsersStep from './steps/UsersStep';
import RolesStep from './steps/RolesStep';

const STEPS: { id: SetupStep; label: string; description: string }[] = [
  {
    id: 'cities',
    label: 'Cities',
    description: 'Setup locations and cities',
  },
  {
    id: 'customers',
    label: 'Customers',
    description: 'Create customer accounts',
  },
  {
    id: 'users',
    label: 'Users',
    description: 'Add users and assign to customers',
  },
  {
    id: 'roles',
    label: 'Roles',
    description: 'Configure user roles and permissions',
  },
];

export default function SetupWizard() {
  const { currentStep, setCurrentStep, stepStatuses } = useSetup();
  const { logout } = useAuth();
  const [autoRun, setAutoRun] = useState(true);

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStep(STEPS[currentStepIndex + 1].id);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(STEPS[currentStepIndex - 1].id);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const renderStepComponent = () => {
    switch (currentStep) {
      case 'cities':
        return <CitiesStep onNext={handleNext} autoRun={autoRun} />;
      case 'customers':
        return <CustomersStep onNext={handleNext} autoRun={autoRun} />;
      case 'users':
        return <UsersStep onNext={handleNext} autoRun={autoRun} />;
      case 'roles':
        return <RolesStep onNext={handleNext} autoRun={autoRun} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Customer Setup Wizard
            </h1>
            <p className="text-muted-foreground mt-1">
              Automated setup for Baynat Smart Systems
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="text-destructive hover:bg-destructive/10"
          >
            Logout
          </Button>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex gap-2 mb-4">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex items-center justify-center h-10 w-10 rounded-lg font-medium transition-all ${
                    index === currentStepIndex
                      ? 'bg-primary text-primary-foreground shadow-lg'
                      : stepStatuses[step.id].completed
                        ? 'bg-green-500/20 text-green-600 border border-green-500/30'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {stepStatuses[step.id].completed ? '✓' : index + 1}
                </button>
                {index < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-1 rounded-full transition-all ${
                      index < currentStepIndex
                        ? 'bg-green-500/30'
                        : 'bg-muted'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step Label */}
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Step {currentStepIndex + 1}: {STEPS[currentStepIndex].label}
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              {STEPS[currentStepIndex].description}
            </p>
          </div>
        </div>

        {/* Settings for auto-run */}
        <div className="mb-6 p-4 bg-card border border-border rounded-lg">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRun}
              onChange={(e) => setAutoRun(e.target.checked)}
              className="w-4 h-4 rounded border-border cursor-pointer"
            />
            <span className="text-sm font-medium text-foreground">
              Auto-run mandatory steps (skip manual entry)
            </span>
          </label>
          <p className="text-xs text-muted-foreground mt-2 ml-7">
            When enabled, setup steps will execute automatically. Disable to manually create entries.
          </p>
        </div>

        {/* Main Content */}
        <Card className="border-0 shadow-xl mb-6 overflow-hidden">
          <div className="p-8">
            {renderStepComponent()}
          </div>
        </Card>

        {/* Navigation */}
        <div className="flex gap-4 justify-between">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="px-6"
          >
            Previous
          </Button>

          <div className="flex gap-2">
            {STEPS.map((step) => (
              <span
                key={step.id}
                className="text-xs text-muted-foreground px-3 py-2 bg-muted rounded-lg"
              >
                {stepStatuses[step.id].completed
                  ? `${step.label}: Complete`
                  : `${step.label}: Pending`}
              </span>
            ))}
          </div>

          <Button
            onClick={handleNext}
            disabled={
              !stepStatuses[currentStep].completed ||
              currentStepIndex === STEPS.length - 1
            }
            className="px-6 bg-primary hover:bg-primary/90"
          >
            {currentStepIndex === STEPS.length - 1 ? 'Complete' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
}
