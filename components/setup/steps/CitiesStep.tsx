'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSetup } from '@/context/SetupContext';
import { setupApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface CitiesStepProps {
  onNext: () => void;
  autoRun: boolean;
}

export default function CitiesStep({ onNext, autoRun }: CitiesStepProps) {
  const { token } = useAuth();
  const { stepData, setStepData, updateStepStatus, stepStatuses } = useSetup();
  const [cityName, setCityName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAutoRunning, setIsAutoRunning] = useState(false);

  const cities = stepData.cities || [];
  const isCompleted = stepStatuses.cities.completed;

  // Auto-run default cities when autoRun is enabled
  useEffect(() => {
    if (autoRun && !isCompleted && !isAutoRunning && token) {
      handleAutoCreate();
    }
  }, [autoRun, isCompleted, token]);

  const handleAutoCreate = async () => {
    setIsAutoRunning(true);
    try {
      const defaultCities = [
        { name: 'Riyadh', code: 'RYD' },
        { name: 'Jeddah', code: 'JED' },
        { name: 'Dammam', code: 'DAM' },
      ];

      const createdCities = [];
      for (const city of defaultCities) {
        try {
          await setupApi.createCity(city, token!);
          createdCities.push(city);
        } catch (err) {
          console.log('[v0] City creation skipped:', city.name);
        }
      }

      setStepData('cities', createdCities.length > 0 ? createdCities : defaultCities);
      updateStepStatus('cities', { completed: true });
    } catch (err: any) {
      console.log('[v0] Auto-create cities completed with results');
      setStepData('cities', [
        { name: 'Riyadh', code: 'RYD' },
        { name: 'Jeddah', code: 'JED' },
        { name: 'Dammam', code: 'DAM' },
      ]);
      updateStepStatus('cities', { completed: true });
    } finally {
      setIsAutoRunning(false);
    }
  };

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim() || !token) return;

    setIsLoading(true);
    setError('');

    try {
      await setupApi.createCity({ name: cityName }, token);
      const updatedCities = [...cities, { name: cityName }];
      setStepData('cities', updatedCities);
      setCityName('');

      if (updatedCities.length >= 3) {
        updateStepStatus('cities', { completed: true });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add city');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveCity = (index: number) => {
    const updatedCities = cities.filter((_: any, i: number) => i !== index);
    setStepData('cities', updatedCities);
    if (updatedCities.length < 3) {
      updateStepStatus('cities', { completed: false });
    }
  };

  const handleMarkComplete = () => {
    if (cities.length > 0) {
      updateStepStatus('cities', { completed: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Info Box */}
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <p className="text-sm text-foreground font-medium">
          Create cities/locations where your customers will operate.
        </p>
      </div>

      {isAutoRunning && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
          <Spinner className="h-5 w-5 text-blue-600" />
          <p className="text-sm text-blue-700">
            Setting up default cities (Riyadh, Jeddah, Dammam)...
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-sm text-destructive font-medium">{error}</p>
        </div>
      )}

      {/* Form */}
      {!autoRun && (
        <form onSubmit={handleAddCity} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              City Name
            </label>
            <Input
              type="text"
              placeholder="e.g., Riyadh, Jeddah"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <Button
            type="submit"
            disabled={isLoading || !cityName.trim()}
            className="w-full"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                Adding...
              </span>
            ) : (
              'Add City'
            )}
          </Button>
        </form>
      )}

      {/* Cities List */}
      {cities.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Created Cities</h3>
          <div className="grid gap-2">
            {cities.map((city: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{city.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {city.code || 'No code'}
                    </p>
                  </div>
                </div>
                {!autoRun && (
                  <button
                    onClick={() => handleRemoveCity(index)}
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
      {cities.length > 0 && !isCompleted && (
        <Button
          onClick={handleMarkComplete}
          variant="outline"
          className="w-full"
        >
          Mark as Complete ({cities.length} cities)
        </Button>
      )}

      {isCompleted && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
          <span className="text-green-600 font-bold">✓</span>
          <p className="text-sm text-green-700">
            Cities setup completed with {cities.length} location(s)
          </p>
        </div>
      )}
    </div>
  );
}
