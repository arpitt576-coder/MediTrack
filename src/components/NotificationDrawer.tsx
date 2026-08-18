import React from 'react';
import { 
  X, 
  Bell, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Heart, 
  Share2, 
  ShieldAlert,
  Trash2
} from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllAsRead: () => void;
  onClearNotifications: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllAsRead,
  onClearNotifications,
  onSelectNotification
}) => {
  if (!isOpen) return null;

  const getNotifIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'low_stock':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'expiry_warning':
        return <Clock className="w-4 h-4 text-rose-600" />;
      case 'caregiver_alert':
      case 'missed_alert':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'share_request':
      case 'share_approved':
        return <Share2 className="w-4 h-4 text-emerald-600" />;
      default:
        return <Bell className="w-4 h-4 text-teal-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col overflow-hidden animate-slide-left">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Notifications</h2>
              <p className="text-xs text-slate-500">{notifications.length} alerts & reminders</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action toolbar */}
        <div className="px-6 py-2.5 bg-slate-100/70 border-b border-slate-200 flex items-center justify-between text-xs">
          <button
            onClick={onMarkAllAsRead}
            className="text-teal-700 font-bold hover:underline"
          >
            Mark all as read
          </button>
          <button
            onClick={onClearNotifications}
            className="text-slate-500 hover:text-rose-600 flex items-center gap-1 font-medium"
          >
            <Trash2 className="w-3 h-3" /> Clear
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.map(item => (
            <div
              key={item.id}
              onClick={() => onSelectNotification(item)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                item.read 
                  ? 'bg-white border-slate-200 text-slate-700 opacity-80' 
                  : 'bg-teal-50/50 border-teal-200 text-slate-900 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white border border-slate-200 shrink-0 mt-0.5">
                  {getNotifIcon(item.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold leading-tight">{item.title}</h3>
                    {!item.read && <span className="w-2 h-2 rounded-full bg-teal-600" />}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{item.body}</p>
                  <span className="text-[10px] text-slate-400 font-medium block mt-2">{item.sent_at}</span>
                </div>
              </div>
            </div>
          ))}

          {notifications.length === 0 && (
            <div className="text-center py-16 text-slate-400 text-xs">
              <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-bold text-slate-600">No active alerts</p>
              <p>You're all caught up with your schedule!</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
