import React from 'react';
import { Bell, Check, Trash2, UserCheck, CheckSquare, Sparkles, Clock } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationsDropdownProps {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onClearNotification: (id: string) => void;
  onClose: () => void;
}

export const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({
  notifications,
  onMarkAllRead,
  onClearNotification,
  onClose,
}) => {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div 
      className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl z-50 overflow-hidden text-neutral-900 dark:text-neutral-100 animate-scale-up"
      id="notifications-dropdown-menu"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-emerald-500" />
          <span className="font-semibold text-sm">Notifications</span>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 flex items-center gap-1 transition-colors"
            id="mark-all-read-btn"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Mark read</span>
          </button>
        )}
      </div>

      {/* List */}
      <div className="max-h-[320px] overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800/60">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-400">
            No notifications at this time
          </div>
        ) : (
          notifications.map(notif => (
            <div 
              key={notif.id}
              className={`p-3.5 flex items-start justify-between gap-3 transition-colors ${
                !notif.read ? 'bg-emerald-500/5 dark:bg-emerald-500/10' : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/40'
              }`}
              id={`notif-item-${notif.id}`}
            >
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 mt-0.5">
                  {notif.type === 'lead' && <UserCheck className="w-4 h-4 text-emerald-500" />}
                  {notif.type === 'task' && <CheckSquare className="w-4 h-4 text-amber-500" />}
                  {notif.type === 'ai' && <Sparkles className="w-4 h-4 text-purple-500" />}
                  {notif.type === 'followup' && <Clock className="w-4 h-4 text-blue-500" />}
                </div>
                <div>
                  <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{notif.title}</div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">{notif.message}</div>
                  <div className="text-[10px] text-neutral-400 mt-1">{notif.timestamp}</div>
                </div>
              </div>
              <button
                onClick={() => onClearNotification(notif.id)}
                className="text-neutral-400 hover:text-red-500 transition-colors p-1"
                title="Dismiss"
                id={`dismiss-notif-${notif.id}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/80 text-center">
        <button
          onClick={onClose}
          className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors font-medium"
          id="close-notif-dropdown"
        >
          Close panel
        </button>
      </div>
    </div>
  );
};
