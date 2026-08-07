import React, { useState } from 'react';
import { Search, Sun, Moon, Bell, Shield, User, ChevronDown, Sparkles, Command, LogOut, Menu } from 'lucide-react';
import { UserRole, AppNotification } from '../types';
import { NotificationsDropdown } from './NotificationsDropdown';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenCmdPalette: () => void;
  notifications: AppNotification[];
  onMarkAllNotificationsRead: () => void;
  onClearNotification: (id: string) => void;
  onOpenAuth: () => void;
  onToggleMobileSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  isDarkMode,
  onToggleDarkMode,
  onOpenCmdPalette,
  notifications,
  onMarkAllNotificationsRead,
  onClearNotification,
  onOpenAuth,
  onToggleMobileSidebar,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between text-zinc-900 dark:text-zinc-100 transition-colors">
      
      {/* Left side: Mobile menu toggle + Cmd+K Search Bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          id="mobile-sidebar-toggle"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Command Palette Trigger Button */}
        <button
          onClick={onOpenCmdPalette}
          id="cmd-k-trigger"
          className="flex items-center gap-3 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/50 rounded-full text-xs text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 transition-all w-48 sm:w-72"
        >
          <Search className="w-3.5 h-3.5 text-zinc-400" />
          <span className="flex-1 text-left truncate">Search or jump to...</span>
          <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-[10px] font-mono text-zinc-400">
            <Command className="w-2.5 h-2.5" />
            <span>K</span>
          </div>
        </button>
      </div>

      {/* Right side: Role Switcher Pill + Theme Toggle + Notifications + User Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        
        {/* Role Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
            id="role-switcher-btn"
          >
            <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline text-zinc-500 dark:text-zinc-400">Role:</span>
            <span>{currentRole}</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>

          {showRoleDropdown && (
            <div 
              className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 p-1 space-y-1 text-xs"
              id="role-dropdown-menu"
            >
              <div className="px-3 py-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Switch RBAC View</div>
              {(['Admin', 'Manager', 'Employee'] as UserRole[]).map(role => (
                <button
                  key={role}
                  onClick={() => {
                    onRoleChange(role);
                    setShowRoleDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between transition-colors ${
                    currentRole === role
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                  }`}
                  id={`role-option-${role}`}
                >
                  <span>{role} View</span>
                  {role === 'Admin' && <span className="text-[10px] text-zinc-400">Company</span>}
                  {role === 'Manager' && <span className="text-[10px] text-zinc-400">Team</span>}
                  {role === 'Employee' && <span className="text-[10px] text-zinc-400">Personal</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme Dark/Light Toggle */}
        <button
          onClick={onToggleDarkMode}
          className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          id="theme-toggle-btn"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-600" />}
        </button>

        {/* Notifications Dropdown Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors relative"
            id="notifications-bell-btn"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <NotificationsDropdown
              notifications={notifications}
              onMarkAllRead={onMarkAllNotificationsRead}
              onClearNotification={onClearNotification}
              onClose={() => setShowNotifications(false)}
            />
          )}
        </div>

        {/* Auth / Account Profile Button */}
        <button
          onClick={onOpenAuth}
          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          id="user-profile-btn"
        >
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
            alt="Sarah Chen"
            className="w-7 h-7 rounded-lg object-cover ring-1 ring-zinc-300 dark:ring-zinc-700"
          />
          <span className="hidden md:inline text-xs font-semibold text-zinc-900 dark:text-zinc-100">Sarah Chen</span>
        </button>

      </div>
    </header>
  );
};
