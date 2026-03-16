'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type SetupStep = 'cities' | 'customers' | 'users' | 'roles';

interface StepData {
  cities?: any[];
  customers?: any[];
  users?: any[];
  roles?: any[];
}

interface StepStatus {
  completed: boolean;
  skipped: boolean;
  error?: string;
}

interface SetupContextType {
  currentStep: SetupStep;
  setCurrentStep: (step: SetupStep) => void;
  stepData: StepData;
  setStepData: (step: SetupStep, data: any[]) => void;
  stepStatuses: Record<SetupStep, StepStatus>;
  updateStepStatus: (step: SetupStep, status: Partial<StepStatus>) => void;
  optionalSteps: Record<string, boolean>;
  toggleOptionalStep: (step: string, enabled: boolean) => void;
  isSetupComplete: boolean;
  resetSetup: () => void;
  getSetupSummary: () => { step: SetupStep; count: number }[];
}

const SetupContext = createContext<SetupContextType | undefined>(undefined);

const SETUP_STEPS: SetupStep[] = ['cities', 'customers', 'users', 'roles'];

export function SetupProvider({ children }: { children: React.ReactNode }) {
  const [currentStep, setCurrentStep] = useState<SetupStep>('cities');
  const [stepData, setStepDataState] = useState<StepData>({});
  const [stepStatuses, setStepStatusesState] = useState<Record<SetupStep, StepStatus>>(
    SETUP_STEPS.reduce((acc, step) => {
      acc[step] = { completed: false, skipped: false };
      return acc;
    }, {} as Record<SetupStep, StepStatus>)
  );
  const [optionalSteps, setOptionalStepsState] = useState<Record<string, boolean>>({});

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('setup_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      setStepDataState(parsed.stepData || {});
      setStepStatusesState(parsed.stepStatuses || {});
      setOptionalStepsState(parsed.optionalSteps || {});
    }
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(
      'setup_data',
      JSON.stringify({
        stepData,
        stepStatuses,
        optionalSteps,
      })
    );
  }, [stepData, stepStatuses, optionalSteps]);

  const setStepData = (step: SetupStep, data: any[]) => {
    setStepDataState((prev) => ({
      ...prev,
      [step]: data,
    }));
  };

  const updateStepStatus = (step: SetupStep, status: Partial<StepStatus>) => {
    setStepStatusesState((prev) => ({
      ...prev,
      [step]: {
        ...prev[step],
        ...status,
      },
    }));
  };

  const toggleOptionalStep = (step: string, enabled: boolean) => {
    setOptionalStepsState((prev) => ({
      ...prev,
      [step]: enabled,
    }));
  };

  const isSetupComplete = SETUP_STEPS.every((step) => stepStatuses[step].completed);

  const resetSetup = () => {
    setStepDataState({});
    setStepStatusesState(
      SETUP_STEPS.reduce((acc, step) => {
        acc[step] = { completed: false, skipped: false };
        return acc;
      }, {} as Record<SetupStep, StepStatus>)
    );
    setOptionalStepsState({});
    localStorage.removeItem('setup_data');
  };

  const getSetupSummary = () => {
    return SETUP_STEPS.map((step) => ({
      step,
      count: stepData[step]?.length || 0,
    }));
  };

  return (
    <SetupContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        stepData,
        setStepData,
        stepStatuses,
        updateStepStatus,
        optionalSteps,
        toggleOptionalStep,
        isSetupComplete,
        resetSetup,
        getSetupSummary,
      }}
    >
      {children}
    </SetupContext.Provider>
  );
}

export function useSetup() {
  const context = useContext(SetupContext);
  if (context === undefined) {
    throw new Error('useSetup must be used within SetupProvider');
  }
  return context;
}
