import React, { useState, useEffect } from 'react';
import { vitalsService, VitalSigns } from '../../services/vitalsService';
import { SectionHeader } from './SectionHeader';
import Button from '../Button';

interface VitalDisplayProps {
  name: string;
  value: string | number | null;
  unit: string;
  icon: string;
  status: 'normal' | 'warning' | 'critical';
}

const VitalDisplay: React.FC<VitalDisplayProps> = ({ name, value, unit, icon, status }) => {
  const statusColors = {
    normal: 'text-secondary-600 dark:text-secondary-400',
    warning: 'text-accent-600 dark:text-accent-400',
    critical: 'text-red-600 dark:text-red-400',
  };

  const statusIndicators = {
    normal: 'bg-secondary-500',
    warning: 'bg-accent-500',
    critical: 'bg-red-500',
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50">
      <div className="flex items-center gap-2.5">
        <span className="text-lg">{icon}</span>
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">{name}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-sm font-bold font-mono ${statusColors[status]}`}>
          {value !== null && value !== undefined ? value : '--'}
        </span>
        <span className="text-[10px] text-neutral-400">{unit}</span>
        <div className={`w-1.5 h-1.5 rounded-full ${statusIndicators[status]} animate-pulse`} />
      </div>
    </div>
  );
};

export const HealthSummaryWidget: React.FC = () => {
  const [vitals, setVitals] = useState<VitalSigns | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLatestVitals = async () => {
      try {
        setLoading(true);
        setError(null);
        // For now, we'll use a mock patient ID. In a real app, this would come from auth context
        const response = await vitalsService.getLatestVitals('current-patient-id');
        setVitals(response);
      } catch (err) {
        console.error('Error fetching latest vitals:', err);
        setError('Failed to load vitals data');
      } finally {
        setLoading(false);
      }
    };

    fetchLatestVitals();
  }, []);

  const getVitalStatus = (value: number | null | undefined, normal: { min: number; max: number }): 'normal' | 'warning' | 'critical' => {
    if (value === null || value === undefined) return 'normal';
    if (value < normal.min * 0.8 || value > normal.max * 1.2) return 'critical';
    if (value < normal.min || value > normal.max) return 'warning';
    return 'normal';
  };

  const formatBloodPressure = (systolic?: number, diastolic?: number): string => {
    if (systolic && diastolic) {
      return `${systolic}/${diastolic}`;
    }
    return '--/--';
  };

  const getBPStatus = (systolic?: number, diastolic?: number): 'normal' | 'warning' | 'critical' => {
    if (!systolic || !diastolic) return 'normal';
    
    // Normal: <120 and <80
    // Elevated: 120-129 and <80
    // Stage 1: 130-139 or 80-89
    // Stage 2: ≥140 or ≥90
    // Crisis: >180 or >120
    
    if (systolic > 180 || diastolic > 120) return 'critical';
    if (systolic >= 140 || diastolic >= 90) return 'warning';
    if (systolic >= 130 || diastolic >= 80) return 'warning';
    return 'normal';
  };

  const formatLastUpdated = (recordedAt?: string): string => {
    if (!recordedAt) return 'Never';
    
    const date = new Date(recordedAt);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Less than 1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1">
        <SectionHeader title="Health Summary" subtitle="Loading..." />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 animate-pulse">
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
                <div className="w-16 h-3 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-12 h-4 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
                <div className="w-6 h-3 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
                <div className="w-1.5 h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1">
        <SectionHeader title="Health Summary" subtitle="Error loading data" />
        <div className="text-center py-6">
          <p className="text-sm text-red-600 dark:text-red-400 mb-3">{error}</p>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1">
      <SectionHeader 
        title="Health Summary" 
        subtitle={`Last updated: ${formatLastUpdated(vitals?.recordedAt)}`}
        action={
          <Button 
            variant="secondary" 
            size="sm"
            onClick={() => {
              // TODO: Navigate to vitals update page or open modal
              console.log('Update vitals clicked');
            }}
          >
            Update Vitals
          </Button>
        }
      />
      
      {!vitals ? (
        <div className="text-center py-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
            <span className="text-2xl">🩺</span>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
            No vital signs recorded yet
          </p>
          <Button 
            variant="primary" 
            size="sm"
            onClick={() => {
              // TODO: Navigate to vitals recording
              console.log('Record first vitals clicked');
            }}
          >
            Record First Vitals
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <VitalDisplay
            name="Temperature"
            value={vitals.temperature ?? null}
            unit="°C"
            icon="🌡️"
            status={getVitalStatus(vitals.temperature, { min: 36.1, max: 37.2 })}
          />
          
          <VitalDisplay
            name="Blood Pressure"
            value={formatBloodPressure(vitals.systolicBP, vitals.diastolicBP)}
            unit="mmHg"
            icon="🩺"
            status={getBPStatus(vitals.systolicBP, vitals.diastolicBP)}
          />
          
          <VitalDisplay
            name="Heart Rate"
            value={vitals.heartRate ?? null}
            unit="bpm"
            icon="❤️"
            status={getVitalStatus(vitals.heartRate, { min: 60, max: 100 })}
          />
          
          <VitalDisplay
            name="Respiratory Rate"
            value={vitals.respiratoryRate ?? null}
            unit="breaths/min"
            icon="💨"
            status={getVitalStatus(vitals.respiratoryRate, { min: 12, max: 20 })}
          />
          
          {vitals.oxygenSaturation && (
            <VitalDisplay
              name="O₂ Saturation"
              value={vitals.oxygenSaturation}
              unit="%"
              icon="💨"
              status={getVitalStatus(vitals.oxygenSaturation, { min: 95, max: 100 })}
            />
          )}
        </div>
      )}
    </div>
  );
};