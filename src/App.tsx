import React, { useState, useEffect } from 'react';
import { UserRole, Customer, Lead, Task, Note, FollowUp, ActivityLogItem, AppNotification, LeadStage } from './types';
import { initialCustomers, initialLeads, initialTasks, initialNotes, initialFollowUps, initialActivityLogs, initialNotifications, mockInvoices } from './mockData';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { CustomersView } from './components/CustomersView';
import { LeadsKanbanView } from './components/LeadsKanbanView';
import { TasksView } from './components/TasksView';
import { FollowupsCalendarView } from './components/FollowupsCalendarView';
import { ActivityLogView } from './components/ActivityLogView';
import { AIFeaturesView } from './components/AIFeaturesView';
import { BillingView } from './components/BillingView';
import { ContactEnrichmentModal } from './components/ContactEnrichmentModal';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [currentView, setCurrentView] = useState<string>('dashboard');

  // Modals & Drawers state
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isEnrichmentModalOpen, setIsEnrichmentModalOpen] = useState(false);

  // CRM Central State
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [followUps, setFollowUps] = useState<FollowUp[]>(initialFollowUps);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>(initialActivityLogs);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);

  // Sync Dark/Light theme class on document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handlers for state modifications
  const handleUpdateCustomer = (updated: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
    // Log activity
    const log: ActivityLogItem = {
      id: `act-${Date.now()}`,
      entityType: 'Customer',
      entityId: updated.id,
      entityName: updated.name,
      action: 'Record Updated',
      description: `Updated customer information for ${updated.name} (${updated.company}).`,
      performedBy: 'User',
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => [log, ...prev]);
  };

  const handleAddCustomer = (newCust: Customer) => {
    setCustomers(prev => [newCust, ...prev]);
    const log: ActivityLogItem = {
      id: `act-${Date.now()}`,
      entityType: 'Customer',
      entityId: newCust.id,
      entityName: newCust.name,
      action: 'Customer Added',
      description: `New customer account ${newCust.company} created with ARR $${newCust.arr.toLocaleString()}.`,
      performedBy: 'User',
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => [log, ...prev]);
  };

  const handleUpdateLeadStage = (leadId: string, newStage: LeadStage) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;

    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: newStage, lastActivity: new Date().toISOString() } : l));

    const log: ActivityLogItem = {
      id: `act-${Date.now()}`,
      entityType: 'Lead',
      entityId: lead.id,
      entityName: lead.name,
      action: 'Pipeline Stage Changed',
      description: `Moved ${lead.company} pipeline deal to '${newStage}' stage ($${lead.dealValue.toLocaleString()}).`,
      performedBy: 'User',
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => [log, ...prev]);
  };

  const handleAddLead = (newLead: Lead) => {
    setLeads(prev => [newLead, ...prev]);
    const log: ActivityLogItem = {
      id: `act-${Date.now()}`,
      entityType: 'Lead',
      entityId: newLead.id,
      entityName: newLead.name,
      action: 'Lead Created',
      description: `New inbound pipeline lead created for ${newLead.company}.`,
      performedBy: 'User',
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => [log, ...prev]);
  };

  const handleAssignLead = (leadId: string, repId: string, repName: string) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, ownerId: repId, ownerName: repName, lastActivity: new Date().toISOString() } : l));
    const targetLead = leads.find(l => l.id === leadId);
    const log: ActivityLogItem = {
      id: `act-${Date.now()}`,
      entityType: 'Lead',
      entityId: leadId,
      entityName: targetLead?.company || targetLead?.name || 'Lead',
      action: 'Lead Auto-Assigned',
      description: `Algorithmic Lead Assignment Engine assigned '${targetLead?.company || 'Lead'}' to ${repName} based on workload capacity & historical win rate.`,
      performedBy: 'Automation',
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => [log, ...prev]);
  };

  const handleAddTask = (newTaskData: Omit<Task, 'id'>) => {
    const newTask: Task = { ...newTaskData, id: `t-${Date.now()}` };
    setTasks(prev => [newTask, ...prev]);
    const log: ActivityLogItem = {
      id: `act-${Date.now()}`,
      entityType: 'Task',
      entityId: newTask.id,
      entityName: newTask.title,
      action: 'Task Created',
      description: `Assigned task '${newTask.title}' to ${newTask.assignedToName}.`,
      performedBy: 'User',
      timestamp: new Date().toISOString()
    };
    setActivityLogs(prev => [log, ...prev]);
  };

  const handleToggleTaskStatus = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextStatus = t.status === 'Completed' ? 'Pending' : 'Completed';
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleAddNote = (entityId: string, content: string) => {
    const newNote: Note = {
      id: `n-${Date.now()}`,
      entityType: 'Customer',
      entityId,
      content,
      authorName: 'Sarah Chen',
      authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      createdAt: new Date().toISOString(),
      tags: ['General']
    };
    setNotes(prev => [newNote, ...prev]);
  };

  const handleToggleFollowUp = (id: string) => {
    setFollowUps(prev => prev.map(f => {
      if (f.id === id) {
        return { ...f, status: f.status === 'Completed' ? 'Upcoming' : 'Completed' };
      }
      return f;
    }));
  };

  const handleMarkNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex font-sans antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-200" id="nexus-app-root">
      
      {/* Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        currentRole={currentRole}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content View Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        
        {/* Top Navbar */}
        <Navbar
          currentRole={currentRole}
          onRoleChange={setCurrentRole}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          onOpenCmdPalette={() => setIsCmdPaletteOpen(true)}
          notifications={notifications}
          onMarkAllNotificationsRead={handleMarkNotificationsRead}
          onClearNotification={handleClearNotification}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Page Content View Router */}
        <main className="flex-1">
          {currentView === 'dashboard' && (
            <DashboardView
              currentRole={currentRole}
              customers={customers}
              leads={leads}
              tasks={tasks}
              onNavigate={setCurrentView}
              onAssignLead={handleAssignLead}
            />
          )}

          {currentView === 'customers' && (
            <CustomersView
              customers={customers}
              notes={notes}
              onUpdateCustomer={handleUpdateCustomer}
              onAddNote={handleAddNote}
              onOpenEnrichmentModal={() => setIsEnrichmentModalOpen(true)}
            />
          )}

          {currentView === 'leads' && (
            <LeadsKanbanView
              leads={leads}
              onUpdateLeadStage={handleUpdateLeadStage}
              onOpenAddLeadModal={() => setIsEnrichmentModalOpen(true)}
              onSelectLead={l => {
                // Navigate or view detail
                setCurrentView('ai');
              }}
            />
          )}

          {currentView === 'tasks' && (
            <TasksView
              tasks={tasks}
              onAddTask={handleAddTask}
              onToggleTaskStatus={handleToggleTaskStatus}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {currentView === 'followups' && (
            <FollowupsCalendarView
              followUps={followUps}
              onAddFollowUp={f => setFollowUps(prev => [{ ...f, id: `f-${Date.now()}` }, ...prev])}
              onToggleComplete={handleToggleFollowUp}
            />
          )}

          {currentView === 'activity' && (
            <ActivityLogView activityLogs={activityLogs} />
          )}

          {currentView === 'ai' && (
            <AIFeaturesView
              leads={leads}
              customers={customers}
              onAddTask={handleAddTask}
              onOpenEnrichmentModal={() => setIsEnrichmentModalOpen(true)}
            />
          )}

          {currentView === 'billing' && (
            <BillingView invoices={mockInvoices} />
          )}
        </main>

      </div>

      {/* Global Modals */}
      <CommandPalette
        isOpen={isCmdPaletteOpen}
        onClose={() => setIsCmdPaletteOpen(false)}
        customers={customers}
        leads={leads}
        tasks={tasks}
        onSelectCustomer={c => {
          setCurrentView('customers');
        }}
        onSelectLead={l => {
          setCurrentView('leads');
        }}
        onNavigate={setCurrentView}
        onQuickAction={action => {
          if (action === 'add-lead') setIsEnrichmentModalOpen(true);
          if (action === 'add-task') setCurrentView('tasks');
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={(role) => {
          setCurrentRole(role);
        }}
      />

      <ContactEnrichmentModal
        isOpen={isEnrichmentModalOpen}
        onClose={() => setIsEnrichmentModalOpen(false)}
        onAddCustomer={handleAddCustomer}
      />

    </div>
  );
}
