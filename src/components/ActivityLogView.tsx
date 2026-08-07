import React, { useState } from 'react';
import { Activity, Sparkles, User, Bot, Clock, Search, Filter } from 'lucide-react';
import { ActivityLogItem } from '../types';

interface ActivityLogViewProps {
  activityLogs: ActivityLogItem[];
}

export const ActivityLogView: React.FC<ActivityLogViewProps> = ({ activityLogs }) => {
  const [performerFilter, setPerformerFilter] = useState<'all' | 'AI Assistant' | 'User' | 'Automation'>('all');
  const [search, setSearch] = useState('');

  const filteredLogs = activityLogs.filter(log => {
    if (performerFilter !== 'all' && log.performedBy !== performerFilter) return false;
    if (search && !log.description.toLowerCase().includes(search.toLowerCase()) && !log.entityName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in" id="activity-log-view-container">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-3">
            <Activity className="w-7 h-7 text-emerald-500" />
            <span>Audit & Activity Log</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Explainable audit trail detailing human team actions and autonomous AI system operations.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        
        <div className="flex items-center gap-2">
          {(['all', 'AI Assistant', 'User', 'Automation'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPerformerFilter(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                performerFilter === p
                  ? 'bg-emerald-500 text-white shadow'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
              id={`audit-filter-${p}`}
            >
              {p === 'all' ? 'All Operations' : p}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search audit trail..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
            id="audit-search-input"
          />
        </div>

      </div>

      {/* Chronological Log Timeline */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-6">
        {filteredLogs.length === 0 ? (
          <div className="text-center p-8 text-xs text-neutral-400">
            No audit logs found for the selected criteria.
          </div>
        ) : (
          filteredLogs.map((log, index) => (
            <div key={log.id} className="flex items-start gap-4 relative" id={`audit-log-item-${log.id}`}>
              {/* Vertical Connector Line */}
              {index !== filteredLogs.length - 1 && (
                <div className="absolute left-4 top-10 bottom-0 w-0.5 bg-neutral-200 dark:bg-neutral-800 -z-0" />
              )}

              {/* Performer Icon Badge */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 z-10 border ${
                log.performedBy === 'AI Assistant' ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' :
                log.performedBy === 'User' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' :
                'bg-blue-500/10 border-blue-500/30 text-blue-500'
              }`}>
                {log.performedBy === 'AI Assistant' && <Sparkles className="w-4 h-4" />}
                {log.performedBy === 'User' && <User className="w-4 h-4" />}
                {log.performedBy === 'Automation' && <Bot className="w-4 h-4" />}
              </div>

              {/* Log Details */}
              <div className="flex-1 bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800 p-3.5 rounded-2xl text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-neutral-900 dark:text-neutral-100">{log.action}</span>
                    <span className="text-neutral-400">•</span>
                    <span className="font-semibold text-emerald-500">{log.entityName}</span>
                  </div>
                  <span className="text-[10px] text-neutral-400">{new Date(log.timestamp).toLocaleString()}</span>
                </div>

                <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">{log.description}</p>

                <div className="flex items-center gap-2 pt-1 text-[10px] text-neutral-400">
                  <span className="px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-semibold">
                    {log.performedBy}
                  </span>
                  {log.metadata?.user && (
                    <span>By: {log.metadata.user}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
