import React, { useState } from 'react';
import { 
  Bot, 
  UserCheck, 
  Zap, 
  Award, 
  CheckCircle2, 
  Sparkles, 
  Sliders, 
  ArrowRight, 
  AlertCircle,
  Briefcase,
  Check
} from 'lucide-react';
import { Lead, Task, User } from '../types';
import { mockUsers } from '../mockData';

interface LeadAssignmentEngineProps {
  leads: Lead[];
  tasks: Task[];
  users?: User[];
  onAssignLead?: (leadId: string, repId: string, repName: string) => void;
}

interface RepEvaluation {
  user: User;
  activeTaskCount: number;
  activeLeadCount: number;
  winRate: number;
  avgCycleDays: number;
  capacityScore: number; // 0-100 based on task workload
  winRateScore: number; // 0-100
  totalFitScore: number; // 0-100
  reasoning: string;
}

export const LeadAssignmentEngine: React.FC<LeadAssignmentEngineProps> = ({
  leads,
  tasks,
  users = mockUsers,
  onAssignLead
}) => {
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id || '');
  const [customDealValue, setCustomDealValue] = useState<number>(75000);
  const [customPriority, setCustomPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [lastAssignedRep, setLastAssignedRep] = useState<{ leadName: string; repName: string } | null>(null);

  // Selected lead object
  const selectedLead = leads.find(l => l.id === selectedLeadId) || leads[0];

  // Static historical win rates & avg cycle for mock users
  const repStatsMap: Record<string, { winRate: number; avgCycleDays: number }> = {
    'u-1': { winRate: 88, avgCycleDays: 18 }, // Sarah Chen
    'u-2': { winRate: 82, avgCycleDays: 24 }, // Marcus Vance
    'u-3': { winRate: 84, avgCycleDays: 21 }, // Elena Rostova
    'u-4': { winRate: 76, avgCycleDays: 28 }, // David Miller
  };

  // Evaluate each rep for the target lead
  const dealVal = selectedLead ? selectedLead.dealValue : customDealValue;
  const prio = selectedLead ? selectedLead.priority : customPriority;

  const evaluations: RepEvaluation[] = users.map(u => {
    const activeTasks = tasks.filter(t => t.assignedToId === u.id && t.status !== 'Completed').length;
    const activeLeads = leads.filter(l => l.ownerId === u.id && l.stage !== 'Won' && l.stage !== 'Lost').length;
    
    const stats = repStatsMap[u.id] || { winRate: 75, avgCycleDays: 25 };
    
    // Capacity score: max 10 tasks allowed before 0 capacity
    const capacityScore = Math.max(0, Math.round(100 - (activeTasks * 15) - (activeLeads * 8)));
    const winRateScore = stats.winRate;

    // Weighting: If deal value > $100k, weight Win Rate higher (65/35). Otherwise, weight capacity higher (50/50)
    const isEnterprise = dealVal >= 100000;
    const winWeight = isEnterprise ? 0.65 : 0.45;
    const capWeight = 1 - winWeight;

    const totalFitScore = Math.round((winRateScore * winWeight) + (capacityScore * capWeight));

    let reasoning = '';
    if (isEnterprise && stats.winRate >= 85) {
      reasoning = `High-value enterprise deal ($${(dealVal/1000).toFixed(0)}k). ${u.name} has elite ${stats.winRate}% win rate and ${activeTasks} active tasks.`;
    } else if (activeTasks <= 2) {
      reasoning = `High bandwidth availability (${activeTasks} active tasks). Reliable ${stats.winRate}% historical closing rate.`;
    } else {
      reasoning = `Solid ${stats.winRate}% win rate with ${activeTasks} tasks pending. Moderate fit.`;
    }

    return {
      user: u,
      activeTaskCount: activeTasks,
      activeLeadCount: activeLeads,
      winRate: stats.winRate,
      avgCycleDays: stats.avgCycleDays,
      capacityScore,
      winRateScore,
      totalFitScore,
      reasoning
    };
  }).sort((a, b) => b.totalFitScore - a.totalFitScore);

  const topCandidate = evaluations[0];

  const handleRunEvaluation = () => {
    setIsEvaluating(true);
    setTimeout(() => {
      setIsEvaluating(false);
    }, 600);
  };

  const handleConfirmAssignment = (repId: string, repName: string) => {
    if (selectedLead && onAssignLead) {
      onAssignLead(selectedLead.id, repId, repName);
      setLastAssignedRep({ leadName: selectedLead.company || selectedLead.name, repName });
      setTimeout(() => setLastAssignedRep(null), 4000);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="lead-assignment-engine-root">
      
      {/* Engine Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-indigo-950 to-zinc-900 text-white shadow-md relative overflow-hidden border border-indigo-900/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-2">
              <Bot className="w-4 h-4" />
              <span>Lashari Automated Lead Assignment Engine</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Algorithmic Sales Matching & Load Balancing
            </h2>
            <p className="text-xs text-zinc-300 mt-2 max-w-2xl leading-relaxed">
              Dynamically evaluates incoming leads against rep availability (active task load) and historical closing efficiency (win rate & cycle speed) to maximize pipeline conversion.
            </p>
          </div>

          <button
            onClick={handleRunEvaluation}
            disabled={isEvaluating}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md flex items-center gap-2 transition-all shrink-0 border border-indigo-400/30"
            id="run-assignment-engine-btn"
          >
            <Sparkles className={`w-4 h-4 ${isEvaluating ? 'animate-spin' : ''}`} />
            <span>{isEvaluating ? 'Evaluating Reps...' : 'Run Auto Evaluation'}</span>
          </button>
        </div>
      </div>

      {lastAssignedRep && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Successfully assigned <strong>{lastAssignedRep.leadName}</strong> to <strong>{lastAssignedRep.repName}</strong>!</span>
          </div>
        </div>
      )}

      {/* Input Selection & Target Lead Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Target Lead Selector */}
        <div className="lg:col-span-1 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
            <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Select Target Incoming Lead</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">
                Choose Pipeline Lead:
              </label>
              <select
                value={selectedLeadId}
                onChange={e => setSelectedLeadId(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
                id="lead-selector-dropdown"
              >
                {leads.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.company} ({l.name}) — ${(l.dealValue/1000).toFixed(0)}k
                  </option>
                ))}
              </select>
            </div>

            {selectedLead && (
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">Company:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{selectedLead.company}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">Deal Value:</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">${selectedLead.dealValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">Priority:</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    selectedLead.priority === 'High' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>
                    {selectedLead.priority}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">Current Owner:</span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">{selectedLead.ownerName}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Algorithm Match Summary Result */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Top Representative Match
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50">
              Optimal Choice
            </span>
          </div>

          {topCandidate && (
            <div className="p-5 rounded-xl bg-gradient-to-br from-indigo-50/50 dark:from-indigo-950/20 via-zinc-50 dark:via-zinc-800/40 to-transparent border border-indigo-200 dark:border-indigo-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img 
                  src={topCandidate.user.avatar} 
                  alt={topCandidate.user.name} 
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-500/30" 
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100">{topCandidate.user.name}</h4>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/50 px-2 py-0.5 rounded-full">
                      {topCandidate.totalFitScore}% Match Score
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{topCandidate.user.title} • {topCandidate.user.department}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 font-sans italic">
                    "{topCandidate.reasoning}"
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleConfirmAssignment(topCandidate.user.id, topCandidate.user.name)}
                className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 shrink-0 transition-all"
                id="assign-top-rep-btn"
              >
                <UserCheck className="w-4 h-4" />
                <span>Assign Lead to {topCandidate.user.name.split(' ')[0]}</span>
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Full Rep Evaluation Rankings Matrix */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
            All Representative Evaluation Scores
          </h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            Evaluated against {tasks.length} active tasks & historical win records
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {evaluations.map((ev, idx) => (
            <div 
              key={ev.user.id} 
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                idx === 0 
                  ? 'bg-indigo-50/30 dark:bg-indigo-950/20 border-indigo-300 dark:border-indigo-800/60 shadow-sm' 
                  : 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200/80 dark:border-zinc-700/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <img src={ev.user.avatar} alt={ev.user.name} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{ev.user.name}</div>
                      <div className="text-[10px] text-zinc-400">{ev.user.title}</div>
                    </div>
                  </div>
                  <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                    ev.totalFitScore >= 80 
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}>
                    {ev.totalFitScore}%
                  </span>
                </div>

                <div className="space-y-1.5 text-[11px] pt-2 border-t border-zinc-200/60 dark:border-zinc-700/60">
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Active Tasks:</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{ev.activeTaskCount} tasks</span>
                  </div>
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Win Rate:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{ev.winRate}%</span>
                  </div>
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Avg Cycle Length:</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{ev.avgCycleDays} days</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleConfirmAssignment(ev.user.id, ev.user.name)}
                className="w-full py-1.5 px-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-center gap-1.5 transition-colors border border-zinc-200/80 dark:border-zinc-700/80"
                id={`assign-lead-btn-${ev.user.id}`}
              >
                <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Assign Lead</span>
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
