import React from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Kanban, 
  CheckSquare, 
  Calendar, 
  Activity, 
  Sparkles, 
  CreditCard, 
  ShieldCheck, 
  X,
  ChevronRight
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  currentRole: UserRole;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  currentRole,
  isMobileOpen,
  onCloseMobile,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'customers', label: 'Customers', icon: Building2, badge: '6' },
    { id: 'leads', label: 'Leads Pipeline', icon: Kanban, badge: '$610k' },
    { id: 'tasks', label: 'Tasks & To-Dos', icon: CheckSquare, badge: '1 Overdue' },
    { id: 'followups', label: 'Follow-ups & Cal', icon: Calendar, badge: '4 upcoming' },
    { id: 'activity', label: 'Audit & Activity Log', icon: Activity, badge: null },
    { id: 'ai', label: 'AI Intelligence', icon: Sparkles, badge: 'Active' },
    { id: 'billing', label: 'Subscription & Billing', icon: CreditCard, badge: null },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 p-4 transition-colors">
      
      {/* Brand Header */}
      <div className="flex items-center justify-between px-2 py-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-900 dark:bg-zinc-100 rounded-lg flex items-center justify-center text-white dark:text-zinc-900">
            <div className="w-4 h-4 border-2 border-white dark:border-zinc-900 rounded-sm" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">LASHARI<span className="text-indigo-600 dark:text-indigo-400">.CRM</span></div>
            <div className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-bold">Workspace</div>
          </div>
        </div>

        {isMobileOpen && (
          <button onClick={onCloseMobile} className="lg:hidden text-zinc-400 hover:text-zinc-900 dark:hover:text-white" id="close-mobile-sidebar-btn">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role Indicator Banner */}
      <div className="mx-1 mb-6 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Active Access</div>
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">{currentRole} Mode</div>
        </div>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        <div className="px-2 py-1 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-1">Navigation</div>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                if (isMobileOpen) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
              }`}
              id={`nav-item-${item.id}`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-105 ${isActive ? 'text-zinc-900 dark:text-zinc-100' : 'opacity-70'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  isActive
                    ? 'bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100'
                    : item.badge.includes('Overdue')
                    ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200/60 dark:border-zinc-700/60'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-[11px]">
            <span>System Status</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> 99.99%
            </span>
          </div>
          <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1">
            Gemini 3.6 Flash Active
          </div>
        </div>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 h-screen sticky top-0 shrink-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative w-72 max-w-full h-full z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
