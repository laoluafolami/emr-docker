import React, { useState, useEffect } from 'react';
import { appointmentsService, Appointment } from '../../services/appointmentsService';
import { SectionHeader } from './SectionHeader';
import Button from '../Button';

interface AppointmentScheduleProps {
  className?: string;
}

const statusColors: Record<string, string> = {
  SCHEDULED: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
  CONFIRMED: 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300',
  IN_PROGRESS: 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300',
  COMPLETED: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400',
  CANCELLED: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
  NO_SHOW: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
};

const getStatusColor = (status: string): string => {
  return statusColors[status] || statusColors.SCHEDULED;
};

const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });
};

const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

const isToday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

const isTodayOrFuture = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
};

export const AppointmentSchedule: React.FC<AppointmentScheduleProps> = ({ className = '' }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTodayOnly, setShowTodayOnly] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get appointments for the next 7 days
        const startDate = new Date();
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 7);
        endDate.setHours(23, 59, 59, 999);

        const appointmentData = await appointmentsService.getDoctorAppointments({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });

        setAppointments(appointmentData);
      } catch (err) {
        console.error('Error fetching appointments:', err);
        setError('Failed to load appointments');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const filteredAppointments = showTodayOnly 
    ? appointments.filter(apt => isToday(apt.scheduledAt))
    : appointments.filter(apt => isTodayOrFuture(apt.scheduledAt));

  const todayAppointments = appointments.filter(apt => isToday(apt.scheduledAt));

  if (loading) {
    return (
      <div className={`bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1 ${className}`}>
        <SectionHeader title="Appointment Schedule" subtitle="Loading..." />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 animate-pulse">
              <div className="w-12 h-8 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
              <div className="w-0.5 h-12 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="w-24 h-3 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
                <div className="w-16 h-2 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
                <div className="w-12 h-4 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1 ${className}`}>
        <SectionHeader title="Appointment Schedule" subtitle="Error loading data" />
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
    <div className={`bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1 ${className}`}>
      <SectionHeader 
        title="Appointment Schedule" 
        subtitle={showTodayOnly 
          ? `Today - ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`
          : 'Next 7 days'
        }
        action={
          <div className="flex items-center gap-2">
            <Button
              variant={showTodayOnly ? "primary" : "secondary"}
              size="sm"
              onClick={() => setShowTodayOnly(true)}
            >
              Today
            </Button>
            <Button
              variant={!showTodayOnly ? "primary" : "secondary"}
              size="sm"
              onClick={() => setShowTodayOnly(false)}
            >
              Week
            </Button>
          </div>
        }
      />
      
      {filteredAppointments.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
            <span className="text-2xl">📅</span>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
            {showTodayOnly ? 'No appointments scheduled for today' : 'No upcoming appointments'}
          </p>
          <p className="text-xs text-neutral-400">
            {showTodayOnly && todayAppointments.length === 0 
              ? 'Enjoy your free day!' 
              : 'Check back later for new appointments'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAppointments.map((appointment) => {
            const isUpcoming = new Date(appointment.scheduledAt) > new Date();
            const appointmentDate = new Date(appointment.scheduledAt);
            const isAppointmentToday = isToday(appointment.scheduledAt);
            
            return (
              <div 
                key={appointment.id} 
                className={`flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer hover:shadow-elevation-2 ${
                  isUpcoming && isAppointmentToday
                    ? 'bg-purple-50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40' 
                    : 'bg-neutral-50 dark:bg-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <div className="text-right flex-shrink-0 w-12">
                  <p className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
                    {formatTime(appointment.scheduledAt)}
                  </p>
                  <p className="text-[10px] text-neutral-400">
                    {formatDuration(appointment.duration)}
                  </p>
                  {!isAppointmentToday && (
                    <p className="text-[10px] text-neutral-400 mt-1">
                      {appointmentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>
                
                <div className={`w-0.5 self-stretch rounded-full flex-shrink-0 ${
                  isUpcoming && isAppointmentToday
                    ? 'bg-purple-400' 
                    : 'bg-neutral-200 dark:bg-neutral-700'
                }`} />
                
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-100 truncate">
                    {appointment.patient?.firstName || 'Unknown'} {appointment.patient?.lastName || 'Patient'}
                  </p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">
                    {appointment.reason || 'General consultation'}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${getStatusColor(appointment.status)}`}>
                      {appointment.status.toLowerCase().replace('_', ' ')}
                    </span>
                    {appointment.patient?.phone && (
                      <span className="text-[10px] text-neutral-400">
                        📞 {appointment.patient.phone}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  {appointment.consultation && (
                    <span className="text-[10px] text-secondary-600 dark:text-secondary-400 font-medium">
                      ✓ Notes
                    </span>
                  )}
                  <svg className="w-4 h-4 text-neutral-300 dark:text-neutral-600 hover:text-purple-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {filteredAppointments.length > 0 && (
        <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-500 dark:text-neutral-400">
              {filteredAppointments.length} appointment{filteredAppointments.length !== 1 ? 's' : ''}
              {showTodayOnly ? ' today' : ' this week'}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                // TODO: Navigate to full appointments page
                console.log('View all appointments clicked');
              }}
            >
              View All
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};