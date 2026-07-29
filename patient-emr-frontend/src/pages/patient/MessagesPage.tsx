import React, { useState, useEffect } from 'react';
import { EmptyState } from '../../components/dashboard/EmptyState';
import { messagesService } from '../../services/messagesService';

export const MessagesPage: React.FC = () => {
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const messagesData = await messagesService.getMessages();
      
      // Transform messages data
      const transformedMessages = messagesData.map(msg => ({
        id: msg.id,
        from: `Dr. ${msg.sender?.firstName || 'Unknown'} ${msg.sender?.lastName || ''}`.trim(),
        avatar: getDoctorAvatar(msg.sender?.firstName || 'Doctor'),
        subject: msg.subject,
        preview: msg.content.substring(0, 100) + (msg.content.length > 100 ? '...' : ''),
        content: msg.content,
        time: formatMessageTime(msg.createdAt),
        date: new Date(msg.createdAt).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        }),
        unread: !msg.isRead
      }));

      setMessages(transformedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (msg: any) => {
    setSelectedMessage(msg);
    
    // Mark as read if unread
    if (msg.unread) {
      try {
        await messagesService.markAsRead(msg.id);
        // Update local state
        setMessages(prev => prev.map(m => 
          m.id === msg.id ? { ...m, unread: false } : m
        ));
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    }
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

  const getDoctorAvatar = (firstName: string): string => {
    const avatars = ['👨‍⚕️', '👩‍⚕️'];
    return avatars[firstName.charCodeAt(0) % 2];
  };

  const unreadCount = messages.filter(m => m.unread).length;

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold font-headline text-neutral-900 dark:text-white">Messages</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">Loading messages...</p>
        </div>
        <div className="grid lg:grid-cols-5 gap-4 h-[calc(100vh-280px)] min-h-[400px]">
          <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-elevation-1 animate-pulse"></div>
          <div className="lg:col-span-3 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-elevation-1 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-headline text-neutral-900 dark:text-white">Messages</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
          Communications from your care team
          {unreadCount > 0 && <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">{unreadCount} unread</span>}
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-4 h-[calc(100vh-280px)] min-h-[400px]">
        {/* Message list */}
        <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-elevation-1 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-neutral-100 dark:border-neutral-800">
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Inbox ({messages.length})</p>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-neutral-50 dark:divide-neutral-800">
            {messages.length === 0 ? (
              <div className="p-8"><EmptyState icon="💬" title="No messages" description="You have no messages from your care team." /></div>
            ) : (
              messages.map(msg => {
                const isUnread = msg.unread;
                const isSelected = selectedMessage?.id === msg.id;
                return (
                  <button key={msg.id} onClick={() => handleSelect(msg)}
                    className={`w-full flex items-start gap-3 p-4 text-left transition-all duration-200 ${isSelected ? 'bg-blue-50 dark:bg-blue-950/20' : isUnread ? 'bg-blue-50/50 dark:bg-blue-950/10 hover:bg-blue-50 dark:hover:bg-blue-950/20' : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50'}`}>
                    <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-lg flex-shrink-0">{msg.avatar}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className={`text-sm truncate ${isUnread ? 'font-bold text-neutral-900 dark:text-white' : 'font-semibold text-neutral-700 dark:text-neutral-300'}`}>{msg.from}</p>
                        <span className="text-[10px] text-neutral-400 flex-shrink-0 ml-2">{msg.time}</span>
                      </div>
                      <p className={`text-xs truncate ${isUnread ? 'font-semibold text-neutral-700 dark:text-neutral-200' : 'text-neutral-600 dark:text-neutral-400'}`}>{msg.subject}</p>
                      <p className="text-[11px] text-neutral-400 dark:text-neutral-500 truncate mt-0.5">{msg.preview}</p>
                    </div>
                    {isUnread && <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Message detail */}
        <div className="lg:col-span-3 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-elevation-1 overflow-hidden flex flex-col">
          {selectedMessage ? (
            <>
              <div className="p-5 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xl flex-shrink-0">{selectedMessage.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-neutral-900 dark:text-white">{selectedMessage.subject}</h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">From: {selectedMessage.from}</p>
                    <p className="text-xs text-neutral-400 mt-0.5">{selectedMessage.date}</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  {selectedMessage.content.split('\n').map((line: string, i: number) => (
                    <p key={i} className={`text-sm text-neutral-700 dark:text-neutral-300 ${line === '' ? 'mb-3' : 'mb-1'}`}>{line || '\u00A0'}</p>
                  ))}
                </div>
              </div>
              <div className="p-4 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30">
                <p className="text-xs text-neutral-400 text-center">This is a one-way message from your care team. For urgent matters, please call the clinic directly.</p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState icon="💬" title="Select a message" description="Choose a message from the list to read it." />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
