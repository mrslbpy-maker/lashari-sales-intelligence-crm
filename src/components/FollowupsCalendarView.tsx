import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Phone, Mail, Video, Plus, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { FollowUp } from '../types';

interface FollowupsCalendarViewProps {
  followUps: FollowUp[];
  onAddFollowUp: (followUp: Omit<FollowUp, 'id'>) => void;
  onToggleComplete: (id: string) => void;
}

export const FollowupsCalendarView: React.FC<FollowupsCalendarViewProps> = ({
  followUps,
  onAddFollowUp,
  onToggleComplete,
}) => {
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in" id="followups-view-container">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-3">
            <CalendarIcon className="w-7 h-7 text-emerald-500" />
            <span>Follow-ups & Calendar</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Dedicated customer follow-up schedule with interactive calendar sync.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'calendar' ? 'bg-white dark:bg-neutral-900 text-emerald-500 shadow-sm' : 'text-neutral-500'
              }`}
              id="view-mode-calendar-btn"
            >
              Calendar View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'list' ? 'bg-white dark:bg-neutral-900 text-emerald-500 shadow-sm' : 'text-neutral-500'
              }`}
              id="view-mode-list-btn"
            >
              List View
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        /* Calendar Grid */
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">August 2026</h2>
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Call</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Email</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Demo / Meeting</span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-neutral-400 py-2 border-b border-neutral-100 dark:border-neutral-800">
            <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {daysInMonth.map(day => {
              const dateStr = `2026-08-${day < 10 ? '0' + day : day}`;
              const dayFollowUps = followUps.filter(f => f.scheduledAt.startsWith(dateStr));
              const isToday = day === 5;

              return (
                <div 
                  key={day}
                  className={`min-h-[90px] p-2 rounded-2xl border transition-all ${
                    isToday 
                      ? 'border-emerald-500/80 bg-emerald-500/5 dark:bg-emerald-500/10' 
                      : 'border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                  id={`calendar-day-${day}`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={`font-bold ${isToday ? 'text-emerald-500' : 'text-neutral-600 dark:text-neutral-400'}`}>
                      {day}
                    </span>
                    {isToday && <span className="text-[9px] font-bold uppercase text-emerald-500">Today</span>}
                  </div>

                  <div className="space-y-1">
                    {dayFollowUps.map(item => (
                      <div 
                        key={item.id}
                        onClick={() => onToggleComplete(item.id)}
                        className={`p-1.5 rounded-lg text-[10px] font-semibold text-white truncate cursor-pointer transition-transform hover:scale-105 shadow-sm ${
                          item.type === 'Call' ? 'bg-blue-600' :
                          item.type === 'Email' ? 'bg-purple-600' : 'bg-emerald-600'
                        }`}
                        title={`${item.company}: ${item.notes}`}
                        id={`cal-item-${item.id}`}
                      >
                        {item.type}: {item.company}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {followUps.map(item => (
            <div 
              key={item.id}
              className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-center justify-between"
              id={`followup-list-item-${item.id}`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl text-white ${
                  item.type === 'Call' ? 'bg-blue-500' :
                  item.type === 'Email' ? 'bg-purple-500' : 'bg-emerald-500'
                }`}>
                  {item.type === 'Call' && <Phone className="w-4 h-4" />}
                  {item.type === 'Email' && <Mail className="w-4 h-4" />}
                  {(item.type === 'Meeting' || item.type === 'Demo') && <Video className="w-4 h-4" />}
                </div>

                <div>
                  <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100">{item.entityName} ({item.company})</div>
                  <div className="text-xs text-neutral-500 mt-0.5">{item.notes}</div>
                  <div className="text-[11px] text-neutral-400 mt-1">Scheduled: {new Date(item.scheduledAt).toLocaleString()}</div>
                </div>
              </div>

              <button
                onClick={() => onToggleComplete(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  item.status === 'Completed'
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                }`}
                id={`toggle-followup-${item.id}`}
              >
                {item.status}
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
