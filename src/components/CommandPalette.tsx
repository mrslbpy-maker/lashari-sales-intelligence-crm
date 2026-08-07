import React, { useState, useEffect } from 'react';
import { Search, Building2, UserCheck, CheckSquare, Sparkles, ArrowRight, X, Command } from 'lucide-react';
import { Customer, Lead, Task } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  leads: Lead[];
  tasks: Task[];
  onSelectCustomer: (c: Customer) => void;
  onSelectLead: (l: Lead) => void;
  onNavigate: (page: string) => void;
  onQuickAction: (action: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  customers,
  leads,
  tasks,
  onSelectCustomer,
  onSelectLead,
  onNavigate,
  onQuickAction,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Trigger open via key
          const btn = document.getElementById('cmd-k-trigger');
          if (btn) btn.click();
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(query.toLowerCase()) || 
    c.company.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 3);

  const filteredLeads = leads.filter(l => 
    l.name.toLowerCase().includes(query.toLowerCase()) || 
    l.company.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 3);

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-sm animate-fade-in" id="cmd-palette-backdrop" onClick={onClose}>
      <div 
        className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 dark:bg-neutral-900 dark:border-neutral-800"
        onClick={e => e.stopPropagation()}
        id="cmd-palette-container"
      >
        {/* Search Header */}
        <div className="flex items-center px-4 py-3 border-b border-neutral-800 gap-3">
          <Search className="w-5 h-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Type a command, customer, lead, or search pages... (Cmd + K)"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none"
            autoFocus
            id="cmd-palette-input"
          />
          <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-neutral-800 border border-neutral-700 text-[10px] text-neutral-400 font-mono">
            <span>ESC</span>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-200" id="cmd-palette-close-btn">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[380px] overflow-y-auto p-2 space-y-3 divide-y divide-neutral-800/60">
          
          {/* Quick Actions */}
          {!query && (
            <div className="pt-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Quick Actions</div>
              <div className="space-y-1">
                <button
                  onClick={() => { onQuickAction('add-lead'); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-neutral-800/80 text-neutral-200 transition-colors"
                  id="cmd-action-add-lead"
                >
                  <div className="flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <span>Create New Lead</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-500" />
                </button>
                <button
                  onClick={() => { onQuickAction('add-task'); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-neutral-800/80 text-neutral-200 transition-colors"
                  id="cmd-action-add-task"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckSquare className="w-4 h-4 text-blue-400" />
                    <span>Add Priority Task</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-500" />
                </button>
                <button
                  onClick={() => { onNavigate('ai'); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-neutral-800/80 text-neutral-200 transition-colors"
                  id="cmd-action-ai-query"
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>Run AI Natural Language Search</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-500" />
                </button>
              </div>
            </div>
          )}

          {/* Customers Match */}
          {filteredCustomers.length > 0 && (
            <div className="pt-2">
              <div className="px-3 py-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Customers</div>
              <div className="space-y-1">
                {filteredCustomers.map(c => (
                  <button
                    key={c.id}
                    onClick={() => { onSelectCustomer(c); onClose(); }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-neutral-800/80 text-neutral-200 transition-colors"
                    id={`cmd-customer-${c.id}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-neutral-400" />
                      <div>
                        <div className="font-medium text-left">{c.name}</div>
                        <div className="text-xs text-neutral-400 text-left">{c.company} • ${c.arr.toLocaleString()} ARR</div>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">{c.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Leads Match */}
          {filteredLeads.length > 0 && (
            <div className="pt-2">
              <div className="px-3 py-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Pipeline Leads</div>
              <div className="space-y-1">
                {filteredLeads.map(l => (
                  <button
                    key={l.id}
                    onClick={() => { onSelectLead(l); onClose(); }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-neutral-800/80 text-neutral-200 transition-colors"
                    id={`cmd-lead-${l.id}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      <div>
                        <div className="font-medium text-left">{l.name}</div>
                        <div className="text-xs text-neutral-400 text-left">{l.company} • ${l.dealValue.toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                        l.aiScore === 'Hot' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        l.aiScore === 'Warm' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}>
                        AI {l.aiScore}
                      </span>
                      <span className="text-xs text-neutral-400">{l.stage}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Navigation Pages */}
          <div className="pt-2">
            <div className="px-3 py-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Navigation</div>
            <div className="grid grid-cols-2 gap-1 p-1">
              {[
                { id: 'dashboard', label: 'Executive Dashboard' },
                { id: 'customers', label: 'Customers Directory' },
                { id: 'leads', label: 'Leads Kanban Board' },
                { id: 'tasks', label: 'Tasks & To-Dos' },
                { id: 'followups', label: 'Follow-ups Calendar' },
                { id: 'activity', label: 'Activity Audit Log' },
                { id: 'ai', label: 'AI Intelligence Center' },
                { id: 'billing', label: 'Subscription & Billing' },
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => { onNavigate(p.id); onClose(); }}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs hover:bg-neutral-800/80 text-neutral-300 transition-colors"
                  id={`cmd-nav-${p.id}`}
                >
                  <span>{p.label}</span>
                  <ArrowRight className="w-3 h-3 text-neutral-500" />
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500">
          <div className="flex items-center gap-2">
            <Command className="w-3 h-3" />
            <span>Search anything in NexusCRM</span>
          </div>
          <span>Press ESC to exit</span>
        </div>
      </div>
    </div>
  );
};
