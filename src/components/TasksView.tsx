import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Plus, 
  AlertCircle, 
  AlertTriangle,
  Calendar as CalendarIcon, 
  User, 
  Check, 
  FileSpreadsheet, 
  Clock, 
  Trash2,
  Bell,
  BellRing,
  Search,
  Filter,
  Tag,
  X
} from 'lucide-react';
import { Task, Priority, TaskStatus } from '../types';
import { exportTasksToExcel } from '../utils/export';

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onToggleTaskStatus: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onAddTask,
  onToggleTaskStatus,
  onDeleteTask,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'overdue' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  // New task form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('2026-08-08');
  const [priority, setPriority] = useState<Priority>('High');
  const [assignedToName, setAssignedToName] = useState('Marcus Vance');

  // Check if a task is past its due date or explicitly marked overdue
  const todayStr = new Date().toISOString().split('T')[0];

  const isTaskOverdue = (task: Task) => {
    if (task.status === 'Completed') return false;
    if (task.status === 'Overdue') return true;
    if (!task.dueDate) return false;
    return task.dueDate < todayStr;
  };

  const overdueTasksCount = tasks.filter(isTaskOverdue).length;

  // Trigger browser notification for past-due tasks
  const handleEnableNotifications = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setNotificationPermission(perm);
        if (perm === 'granted') {
          if (overdueTasksCount > 0) {
            new Notification('Lashari CRM - Overdue Task Alert', {
              body: `Warning: You have ${overdueTasksCount} task(s) past due date requiring attention.`,
              icon: '/favicon.ico'
            });
          } else {
            new Notification('Lashari CRM - Task Notifications Active', {
              body: 'You will receive browser notifications for tasks passing their due date.',
              icon: '/favicon.ico'
            });
          }
        }
      } catch (err) {
        console.error('Error requesting notification permission:', err);
      }
    }
  };

  // Automatically alert if notifications are granted and new overdue tasks are detected
  useEffect(() => {
    if (notificationPermission === 'granted' && overdueTasksCount > 0) {
      // Fire browser notification
      new Notification('Lashari CRM - Past Due Tasks Alert', {
        body: `Attention: ${overdueTasksCount} task(s) are past their due date.`,
        tag: 'overdue-tasks-alert'
      });
    }
  }, [overdueTasksCount, notificationPermission]);

  const filteredTasks = tasks.filter(t => {
    // Status filter
    if (filter === 'pending' && (t.status !== 'Pending' || isTaskOverdue(t))) return false;
    if (filter === 'overdue' && !isTaskOverdue(t)) return false;
    if (filter === 'completed' && t.status !== 'Completed') return false;

    // Priority level filter
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

    // Real-time search text filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const titleMatch = (t.title || '').toLowerCase().includes(q);
      const descMatch = (t.description || '').toLowerCase().includes(q);
      const assigneeMatch = (t.assignedToName || '').toLowerCase().includes(q);
      const relatedMatch = (t.relatedName || '').toLowerCase().includes(q);
      if (!titleMatch && !descMatch && !assigneeMatch && !relatedMatch) return false;
    }

    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      description: description.trim(),
      dueDate,
      priority,
      status: 'Pending',
      assignedToId: 'u-2',
      assignedToName,
      relatedType: 'Lead',
      relatedId: 'l-201',
      relatedName: 'Datadog EMEA Deployment'
    });
    setTitle('');
    setDescription('');
    setShowAddModal(false);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in" id="tasks-view-container">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-3">
            <CheckSquare className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            <span>Tasks & To-Dos</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Team task assignment with due date warnings and automated browser notifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Notification Button */}
          <button
            onClick={handleEnableNotifications}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all border ${
              notificationPermission === 'granted'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
            }`}
            id="enable-notifications-btn"
            title="Enable browser notifications for past due tasks"
          >
            {notificationPermission === 'granted' ? (
              <>
                <BellRing className="w-4 h-4 text-emerald-500 animate-pulse" />
                <span>Alerts Enabled</span>
              </>
            ) : (
              <>
                <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Enable Notifications</span>
              </>
            )}
          </button>

          <button
            onClick={() => exportTasksToExcel(tasks)}
            className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2 transition-colors border border-zinc-200 dark:border-zinc-700"
            id="export-tasks-excel-btn"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Export Tasks</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold text-xs shadow-sm flex items-center gap-2 transition-all"
            id="add-task-btn"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Warning Banner if there are overdue tasks */}
      {overdueTasksCount > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 flex items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500 text-white shrink-0 shadow-md">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-200">
                Action Required: {overdueTasksCount} Task(s) Past Due Date
              </h4>
              <p className="text-xs text-rose-600 dark:text-rose-300/80 mt-0.5">
                Certain tasks have passed their scheduled deadline. Review highlighted items below.
              </p>
            </div>
          </div>

          <button
            onClick={() => setFilter('overdue')}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors shrink-0 shadow-sm"
            id="view-overdue-tasks-banner-btn"
          >
            View Overdue Tasks
          </button>
        </div>
      )}

      {/* Real-time Search & Multi-Filter Controls */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
        {/* Real-time Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks instantly by title, description, or assignee name..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            id="task-search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Controls Row: Status & Priority Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Status:
            </span>
            {[
              { id: 'all', label: `All (${tasks.length})` },
              { id: 'pending', label: 'Pending' },
              { id: 'overdue', label: `Overdue (${overdueTasksCount})` },
              { id: 'completed', label: 'Completed' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                  filter === f.id
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
                id={`task-filter-${f.id}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Priority Level Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mr-1 flex items-center gap-1">
              <Tag className="w-3 h-3 text-indigo-500" /> Priority:
            </span>
            {[
              { id: 'all', label: 'All Priorities' },
              { id: 'High', label: 'High Priority', color: 'text-rose-600 dark:text-rose-400' },
              { id: 'Medium', label: 'Medium', color: 'text-amber-600 dark:text-amber-400' },
              { id: 'Low', label: 'Low', color: 'text-indigo-600 dark:text-indigo-400' },
            ].map(p => (
              <button
                key={p.id}
                onClick={() => setPriorityFilter(p.id as any)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                  priorityFilter === p.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
                id={`task-priority-filter-${p.id}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Task Cards List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-zinc-400 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">
            {searchQuery ? `No tasks match your search "${searchQuery}".` : 'No tasks found matching current filters.'}
          </div>
        ) : (
          filteredTasks.map(task => {
            const isOverdue = isTaskOverdue(task);
            const isDone = task.status === 'Completed';

            return (
              <div 
                key={task.id}
                className={`p-4 rounded-2xl bg-white dark:bg-zinc-900 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm relative ${
                  isOverdue ? 'border-rose-500/80 bg-rose-500/5 dark:bg-rose-950/20 shadow-rose-500/10 ring-1 ring-rose-500/40' :
                  isDone ? 'border-zinc-200 dark:border-zinc-800/60 opacity-60' :
                  'border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/30'
                }`}
                id={`task-item-${task.id}`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={() => onToggleTaskStatus(task.id)}
                    className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                      isDone ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-zinc-300 dark:border-zinc-600 hover:border-indigo-500'
                    }`}
                    id={`toggle-task-${task.id}`}
                  >
                    {isDone && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-sm font-bold ${isDone ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                        {task.title}
                      </span>
                      {isOverdue && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white flex items-center gap-1 shadow-sm uppercase tracking-wide">
                          <AlertTriangle className="w-3 h-3 animate-pulse" /> Past Due Date
                        </span>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">{task.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 mt-2">
                      <span className={`flex items-center gap-1 font-semibold ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-400'}`}>
                        <CalendarIcon className="w-3 h-3" />
                        Due: {task.dueDate} {isOverdue && '(Expired)'}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-zinc-400" />
                        Assigned to: {task.assignedToName}
                      </span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                        {task.relatedType}: {task.relatedName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  {/* Visual Priority Badge */}
                  <span className={`text-[10px] px-3 py-1 rounded-full font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-xs border ${
                    task.priority === 'High' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30' :
                    task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30' :
                    'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
                  }`}
                  id={`task-priority-badge-${task.id}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      task.priority === 'High' ? 'bg-rose-500 animate-ping' :
                      task.priority === 'Medium' ? 'bg-amber-500' :
                      'bg-indigo-500'
                    }`} />
                    {task.priority} Priority
                  </span>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-500 rounded-lg transition-colors"
                    title="Delete Task"
                    id={`delete-task-${task.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Add Task */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" id="add-task-modal">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl relative text-zinc-900 dark:text-zinc-100">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-100">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold mb-4">Add Priority Task</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prepare custom security doc"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
                  id="task-title-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Additional context or links..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
                  id="task-desc-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100"
                    id="task-due-date-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as Priority)}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100"
                    id="task-priority-select"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold text-xs rounded-xl shadow-sm transition-all mt-2"
                id="save-task-btn"
              >
                Create Task
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

