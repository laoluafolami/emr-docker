import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/dashboard/StatCard';
import { SectionHeader } from '../../components/dashboard/SectionHeader';
import { HealthSummaryWidget } from '../../components/dashboard/HealthSummaryWidget';
import { appointmentsService } from '../../services/appointmentsService';
import { labResultsService } from '../../services/labResultsService';
import { prescriptionsService } from '../../services/prescriptionsService';
import { messagesService } from '../../services/messagesService';
import { dashboardService } from '../../services/dashboardService';

const statusColors: Record<string, string> = {
  confirmed: 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300',
  scheduled: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
  reviewed: 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300',
  completed: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
  pending: 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300',
  abnormal: 'bg-error-100 text-error-700 dark:bg-error-900/40 dark:text-error-300',
  active: 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300',
};

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [labResults, setLabResults] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [overview, setOverview] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch all dashboard data in parallel
      const [
        appointmentsData,
        labResultsData,
        prescriptionsData,
        messagesData,
        overviewData
      ] = await Promise.all([
        appointmentsService.getAppointments({ status: 'SCHEDULED,CONFIRMED' }).catch(() => []),
        labResultsService.getLabResults({ status: 'COMPLETED,REVIEWED' }).catch(() => []),
        prescriptionsService.getActivePrescriptions().catch(() => []),
        messagesService.getMessages().catch(() => []),
        dashboardService.getQuickOverview().catch(() => ({}))
      ]);

      // Transform appointments data
      const transformedAppointments = appointmentsData.slice(0, 3).map(apt => ({
        id: apt.id,
        doctor: `Dr. ${apt.doctor?.firstName || 'Unknown'} ${apt.doctor?.lastName || ''}`.trim(),
        specialty: apt.doctor?.doctorProfile?.specialization || 'General Practice',
        date: formatAppointmentDate(apt.scheduledAt),
        time: formatAppointmentTime(apt.scheduledAt),
        status: apt.status.toLowerCase(),
        avatar: getDoctorAvatar(apt.doctor?.firstName || 'Doctor')
      }));

      // Transform lab results data
      const transformedLabResults = labResultsData.slice(0, 3).map(lab => ({
        id: lab.id,
        test: lab.testName,
        date: new Date(lab.completedAt || lab.createdAt).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        }),
        status: lab.status.toLowerCase(),
        flag: lab.flag
      }));

      // Transform prescriptions data
      const transformedPrescriptions = prescriptionsData.slice(0, 3).map(rx => ({
        id: rx.id,
        medication: `${rx.medicationName} ${rx.dosage}`,
        frequency: rx.frequency,
        refills: rx.refillsRemaining,
        daysLeft: calculateDaysLeft(rx.expiresAt)
      }));

      // Transform messages data
      const transformedMessages = messagesData.slice(0, 2).map(msg => ({
        id: msg.id,
        from: `Dr. ${msg.sender?.firstName || 'Unknown'} ${msg.sender?.lastName || ''}`.trim(),
        preview: msg.content.substring(0, 60) + (msg.content.length > 60 ? '...' : ''),
        time: formatMessageTime(msg.createdAt),
        unread: !msg.isRead
      }));

      setAppointments(transformedAppointments);
      setLabResults(transformedLabResults);
      setPrescriptions(transformedPrescriptions);
      setMessages(transformedMessages);
      setOverview(overviewData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const formatAppointmentDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const formatAppointmentTime = (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatMessageTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const calculateDaysLeft = (expiresAt?: string): number => {
    if (!expiresAt) return 30; // Default if no expiry date
    const expiry = new Date(expiresAt);
    const now = new Date();
    const diffInDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diffInDays);
  };

  const getDoctorAvatar = (firstName: string): string => {
    const avatars = ['👨‍⚕️', '👩‍⚕️'];
    return avatars[firstName.charCodeAt(0) % 2];
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        {/* Loading skeleton */}
        <div className="h-32 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl animate-pulse"></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-neutral-200 dark:bg-neutral-800 rounded-2xl animate-pulse"></div>
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 bg-neutral-200 dark:bg-neutral-800 rounded-2xl animate-pulse"></div>
          <div className="h-64 bg-neutral-200 dark:bg-neutral-800 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 p-6 text-white shadow-elevation-3">
        <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 rounded-full bg-white/10 blur-xl" />
        <div className="relative">
          <p className="text-blue-100 text-sm font-medium mb-1">{greeting} 👋</p>
          <h1 className="text-2xl font-bold font-headline mb-1">{user?.firstName} {user?.lastName}</h1>
          <p className="text-blue-100 text-sm">Here's your health overview for today.</p>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-3 py-2">
            <span className="text-sm">📅</span>
            <span className="text-xs font-medium">{overview.appointmentsToday || 0} appointment{overview.appointmentsToday === 1 ? '' : 's'} today</span>
          </div>
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-3 py-2">
            <span className="text-sm">💊</span>
            <span className="text-xs font-medium">{overview.activePrescriptions || 0} active prescriptions</span>
          </div>
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-3 py-2">
            <span className="text-sm">💬</span>
            <span className="text-xs font-medium">{overview.unreadMessages || 0} unread message{overview.unreadMessages === 1 ? '' : 's'}</span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Appointments" 
          value={appointments.length.toString()} 
          subtitle={`${appointments.filter(a => a.status !== 'completed').length} upcoming`} 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} 
          gradient="from-blue-500 to-cyan-400" 
        />
        <StatCard 
          title="Lab Results" 
          value={labResults.length.toString()} 
          subtitle={`${labResults.filter(l => l.flag).length} flagged`} 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>} 
          gradient="from-purple-500 to-indigo-400" 
        />
        <StatCard 
          title="Prescriptions" 
          value={prescriptions.length.toString()} 
          subtitle={`${prescriptions.filter(p => p.daysLeft <= 7).length} refill soon`} 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>} 
          gradient="from-emerald-500 to-teal-400" 
        />
        <StatCard 
          title="Messages" 
          value={messages.length.toString()} 
          subtitle={`${messages.filter(m => m.unread).length} unread`} 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>} 
          gradient="from-orange-500 to-amber-400" 
        />
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Appointments */}
        <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1">
          <SectionHeader
            title="Upcoming Appointments"
            subtitle="Your scheduled consultations"
            action={
              <button className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">Book New</button>
            }
          />
          <div className="space-y-3">
            {appointments.map((apt) => (
              <div key={apt.id} className="flex items-center gap-4 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors duration-200 cursor-pointer group">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xl flex-shrink-0">
                  {apt.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate">{apt.doctor}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">{apt.specialty}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">{apt.date}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">{apt.time}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0 ${statusColors[apt.status]}`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Health Summary Widget */}
        <HealthSummaryWidget />
      </div>

      {/* Bottom grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Lab Results */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1">
          <SectionHeader title="Recent Lab Results" subtitle="Latest test results" action={<button className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">View All</button>} />
          <div className="space-y-3">
            {labResults.map((lab) => (
              <div key={lab.id} className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 hover:bg-purple-50 dark:hover:bg-purple-950/20 transition-colors cursor-pointer">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate">{lab.test}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">{lab.date}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {lab.flag && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">⚠ Flag</span>}
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[lab.status]}`}>{lab.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Messages + Prescriptions */}
        <div className="space-y-4">
          {/* Messages */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1">
            <SectionHeader title="Messages" subtitle="From your care team" action={<button className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">View All</button>} />
            <div className="space-y-2">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer ${msg.unread ? 'bg-blue-50 dark:bg-blue-950/20' : 'bg-neutral-50 dark:bg-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}>
                  <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-sm flex-shrink-0">👨‍⚕️</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-100">{msg.from}</p>
                      <span className="text-[10px] text-neutral-400">{msg.time}</span>
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{msg.preview}</p>
                  </div>
                  {msg.unread && <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />}
                </div>
              ))}
            </div>
          </div>

          {/* Prescriptions */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-5 shadow-elevation-1">
            <SectionHeader title="Active Prescriptions" />
            <div className="space-y-2">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-sm flex-shrink-0">💊</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-100 truncate">{rx.medication}</p>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400">{rx.frequency}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-xs font-bold ${rx.daysLeft <= 7 ? 'text-accent-600 dark:text-accent-400' : 'text-neutral-600 dark:text-neutral-400'}`}>{rx.daysLeft}d left</p>
                    <p className="text-[10px] text-neutral-400">{rx.refills} refills</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
