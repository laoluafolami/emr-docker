import React, { useState, useEffect } from 'react';
import { appointmentsService, Appointment } from '../../services/appointmentsService';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

const statusColors: Record<string, string> = {
  CONFIRMED: 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300',
  SCHEDULED: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  COMPLETED: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  CANCELLED: 'bg-error-100 text-error-700 dark:bg-error-900/40 dark:text-error-300',
  NO_SHOW: 'bg-gray-100 text-gray-700 dark:bg-gray-900/40 dark:text-gray-300',
};

const statusLabels: Record<string, string> = {
  CONFIRMED: 'Confirmed',
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No Show',
};

interface AppointmentWithDay extends Appointment {
  day: string;
  time: string;
  isToday: boolean;
}

export const SchedulePage: React.FC = () => {
  const [view, setView] = useState<'week' | 'list'>('list');
  const [appointments, setAppointments] = useState<AppointmentWithDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const today = new Date();
  const todayString = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Get start and end of current week
  const getWeekRange = () => {
    const startOfWeek = new Date(today);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday start
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return {
      start: startOfWeek.toISOString(),
      end: endOfWeek.toISOString(),
    };
  };

  const formatAppointmentData = (appointments: Appointment[]): AppointmentWithDay[] => {
    return appointments.map(appointment => {
      const scheduledDate = new Date(appointment.scheduledAt);
      const dayIndex = scheduledDate.getDay();
      const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayIndex];
      const time = scheduledDate.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: false 
      });

      // Check if appointment is today
      const isToday = scheduledDate.toDateString() === today.toDateString();

      return {
        ...appointment,
        day: dayName,
        time,
        isToday,
      };
    });
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const weekRange = getWeekRange();
      const data = await appointmentsService.getDoctorAppointments({
        startDate: weekRange.start,
        endDate: weekRange.end,
      });
      
      const formattedData = formatAppointmentData(data);
      setAppointments(formattedData);
    } catch (err) {
      console.error('Error fetching appointments:', err);
      setError('Failed to load appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold font-headline text-neutral-900 dark:text-white">Schedule</h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{todayString}</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <span className="ml-3 text-neutral-600 dark:text-neutral-400">Loading appointments...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold font-headline text-neutral-900 dark:text-white">Schedule</h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{todayString}</p>
          </div>
        </div>
        <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-2xl p-6 text-center">
          <p className="text-error-700 dark:text-error-300 mb-4">{error}</p>
          <button
            onClick={fetchAppointments}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const todayAppointments = appointments.filter(apt => apt.isToday);
  const confirmedCount = appointments.filter(apt => apt.status === 'CONFIRMED').length;
  const scheduledCount = appointments.filter(apt => apt.status === 'SCHEDULED').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold font-headline text-neutral-900 dark:text-white">Schedule</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{todayString}</p>
          {todayAppointments.length > 0 && (
            <p className="text-sm text-primary-600 dark:text-primary-400 mt-1">
              {todayAppointments.length} appointment{todayAppointments.length !== 1 ? 's' : ''} today
            </p>
          )}
        </div>
        <div className="flex gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
          {(['list', 'week'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize ${view === v ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-elevation-1' : 'text-neutral-500 dark:text-neutral-400'}`}>
              {v === 'list' ? '📋 List' : '📅 Week'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'This Week', value: appointments.length, icon: '📅', color: 'from-purple-500 to-indigo-400' },
          { label: 'Confirmed', value: confirmedCount, icon: '✅', color: 'from-secondary-500 to-green-400' },
          { label: 'Scheduled', value: scheduledCount, icon: '🕐', color: 'from-primary-500 to-blue-400' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-4 shadow-elevation-1">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg mb-3`}>{s.icon}</div>
            <p className="text-2xl font-bold text-neutral-900 dark:text-white">{s.value}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{s.label}</p>
          </div>
        ))}
      </div>

      {appointments.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-elevation-1 p-8 text-center">
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">No appointments this week</h3>
          <p className="text-neutral-500 dark:text-neutral-400">Your schedule is clear for this week.</p>
        </div>
      ) : view === 'list' ? (
        /* List view */
        <div className="space-y-3">
          {DAYS.map(day => {
            const dayApts = appointments.filter(a => a.day === day);
            if (dayApts.length === 0) return null;
            
            const dayName = day === 'Mon' ? 'Monday' : day === 'Tue' ? 'Tuesday' : day === 'Wed' ? 'Wednesday' : 
                           day === 'Thu' ? 'Thursday' : day === 'Fri' ? 'Friday' : day === 'Sat' ? 'Saturday' : 'Sunday';
            
            return (
              <div key={day} className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-elevation-1 overflow-hidden">
                <div className="px-5 py-3 bg-neutral-50 dark:bg-neutral-800/50 border-b border-neutral-100 dark:border-neutral-800">
                  <p className="text-sm font-bold text-neutral-700 dark:text-neutral-200">{dayName}</p>
                </div>
                <div className="divide-y divide-neutral-50 dark:divide-neutral-800">
                  {dayApts.map(apt => (
                    <div 
                      key={apt.id} 
                      className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${
                        apt.isToday 
                          ? 'bg-primary-50/50 dark:bg-primary-950/20 hover:bg-primary-100/50 dark:hover:bg-primary-950/30' 
                          : 'hover:bg-purple-50/40 dark:hover:bg-purple-950/10'
                      }`}
                    >
                      <div className="text-right w-14 flex-shrink-0">
                        <p className={`text-sm font-bold ${apt.isToday ? 'text-primary-700 dark:text-primary-300' : 'text-neutral-700 dark:text-neutral-200'}`}>
                          {apt.time}
                        </p>
                        <p className="text-[10px] text-neutral-400">{apt.duration}min</p>
                      </div>
                      <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${
                        apt.isToday 
                          ? 'bg-primary-500' 
                          : apt.status === 'CONFIRMED' 
                            ? 'bg-secondary-400' 
                            : 'bg-primary-400'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${apt.isToday ? 'text-primary-900 dark:text-primary-100' : 'text-neutral-800 dark:text-neutral-100'}`}>
                          {apt.patient?.firstName || 'Unknown'} {apt.patient?.lastName || 'Patient'}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {apt.reason || 'General consultation'}
                        </p>
                        {apt.patient?.phone && (
                          <p className="text-xs text-neutral-400 dark:text-neutral-500">
                            📞 {apt.patient.phone}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${statusColors[apt.status]}`}>
                          {statusLabels[apt.status]}
                        </span>
                        {apt.isToday && (
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-primary-500 text-white">
                            TODAY
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Week grid view */
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-elevation-1 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-neutral-100 dark:border-neutral-800">
                  <th className="w-16 px-3 py-3 text-xs font-semibold text-neutral-400 text-left">Time</th>
                  {DAYS.map(d => (
                    <th key={d} className="px-2 py-3 text-xs font-semibold text-neutral-600 dark:text-neutral-300 text-center">{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50 dark:divide-neutral-800">
                {HOURS.map(hour => (
                  <tr key={hour} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                    <td className="px-3 py-2 text-xs font-mono text-neutral-400">{hour}</td>
                    {DAYS.map(day => {
                      const apt = appointments.find(a => a.day === day && a.time === hour);
                      return (
                        <td key={day} className="px-1 py-1 text-center">
                          {apt && (
                            <div className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold text-left relative ${
                              apt.isToday 
                                ? 'bg-primary-200 text-primary-800 dark:bg-primary-800/60 dark:text-primary-200 ring-2 ring-primary-400' 
                                : apt.status === 'CONFIRMED' 
                                  ? 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300' 
                                  : 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                            }`}>
                              <p className="truncate">{apt.patient?.firstName || 'Unknown'} {apt.patient?.lastName || 'Patient'}</p>
                              <p className="opacity-70 truncate">{apt.reason || 'Consultation'}</p>
                              {apt.isToday && (
                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary-500 rounded-full"></div>
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
