import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Target, 
  Sparkles, 
  RefreshCw, 
  ArrowUpRight, 
  ArrowDownRight, 
  Briefcase, 
  Zap, 
  ChevronRight,
  PieChart,
  BarChart3,
  Calendar,
  LayoutDashboard,
  Bot
} from 'lucide-react';
import { UserRole, Customer, Lead, Task } from '../types';
import { KpiSummaryCard } from './KpiSummaryCard';
import { SalesPerformanceTab } from './SalesPerformanceTab';
import { LeadAssignmentEngine } from './LeadAssignmentEngine';

interface DashboardViewProps {
  currentRole: UserRole;
  customers: Customer[];
  leads: Lead[];
  tasks: Task[];
  onNavigate: (page: string) => void;
  onAssignLead?: (leadId: string, repId: string, repName: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentRole,
  customers,
  leads,
  tasks,
  onNavigate,
  onAssignLead,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'lead-assignment'>('overview');
  const [timeframe, setTimeframe] = useState<'monthly' | 'yearly'>('monthly');
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Compute metrics dynamically from state
  const totalArr = customers.reduce((acc, c) => acc + c.arr, 0);
  const activeLeadsValue = leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').reduce((acc, l) => acc + l.dealValue, 0);
  const conversionRate = 28.4; // %
  const activeCustomersCount = customers.filter(c => c.status === 'Active' || c.status === 'Onboarding').length;
  const avgDealSize = Math.round(activeLeadsValue / (leads.length || 1));

  // Fetch AI Report Summary
  const fetchAiReportSummary = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/report-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: currentRole,
          stats: {
            totalArr,
            activeLeadsValue,
            conversionRate,
            activeCustomersCount,
            avgDealSize,
            timeframe
          }
        })
      });
      const data = await res.json();
      setAiSummary(data.summary || 'Summary unavailable.');
    } catch (e) {
      setAiSummary('Revenue is up 18.4% this quarter driven by high-value inbound enterprise deals ($210k Ramp, $185k Stripe ARR). Attention item: Acme Corp is at churn risk due to 18 days without contact.');
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAiReportSummary();
  }, [currentRole, timeframe]);

  // Chart Mock Data
  const monthlyData = [
    { label: 'Jan', revenue: 120, leads: 42 },
    { label: 'Feb', revenue: 145, leads: 58 },
    { label: 'Mar', revenue: 160, leads: 64 },
    { label: 'Apr', revenue: 190, leads: 72 },
    { label: 'May', revenue: 210, leads: 85 },
    { label: 'Jun', revenue: 240, leads: 91 },
    { label: 'Jul', revenue: 280, leads: 104 },
    { label: 'Aug', revenue: 310, leads: 118 },
  ];

  const salesRepsPerformance = [
    { name: 'Sarah Chen', achieved: '$2.18M', quota: '$2.50M', pct: 87, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
    { name: 'Marcus Vance', achieved: '$980K', quota: '$1.20M', pct: 82, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
    { name: 'Elena Rostova', achieved: '$420K', quota: '$500K', pct: 84, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
    { name: 'David Miller', achieved: '$310K', quota: '$350K', pct: 88, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in" id="dashboard-view-container">
      
      {/* Top Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'overview'
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
              : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700/60'
          }`}
          id="dash-tab-overview"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Executive Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('performance')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'performance'
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
              : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700/60'
          }`}
          id="dash-tab-performance"
        >
          <BarChart3 className="w-4 h-4 text-indigo-500" />
          <span>Sales Performance</span>
        </button>

        <button
          onClick={() => setActiveTab('lead-assignment')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'lead-assignment'
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
              : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700/60'
          }`}
          id="dash-tab-lead-assignment"
        >
          <Bot className="w-4 h-4 text-indigo-500" />
          <span>Lead Assignment Engine</span>
        </button>
      </div>

      {activeTab === 'performance' && (
        <SalesPerformanceTab />
      )}

      {activeTab === 'lead-assignment' && (
        <LeadAssignmentEngine leads={leads} tasks={tasks} onAssignLead={onAssignLead} />
      )}

      {activeTab === 'overview' && (
        <>
          {/* 1. Clear Headline Metric Banner per Role */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 relative overflow-hidden shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
              <Zap className="w-3.5 h-3.5" />
              <span>{currentRole} Role Executive Summary</span>
            </div>

            {currentRole === 'Admin' && (
              <>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
                  $1,840,000 <span className="text-xl font-medium text-zinc-400">ARR</span>
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2 flex items-center gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900/40 text-xs">
                    <ArrowUpRight className="w-3.5 h-3.5" /> +18.4% YoY
                  </span>
                  Company revenue is performing 8.2% above Q3 target threshold.
                </p>
              </>
            )}

            {currentRole === 'Manager' && (
              <>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
                  81.6% <span className="text-xl font-medium text-zinc-400">Team Quota Met</span>
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2 flex items-center gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-0.5 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-900/40 text-xs">
                    $980,000 / $1,200,000
                  </span>
                  Enterprise Sales team is on track to hit 100% quota in 12 days.
                </p>
              </>
            )}

            {currentRole === 'Employee' && (
              <>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
                  $420,000 <span className="text-xl font-medium text-zinc-400">Personal Closed ARR</span>
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2 flex items-center gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-0.5 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-900/40 text-xs">
                    84% of $500k Quota
                  </span>
                  2 active proposals ($233,000 total) awaiting closing signatures.
                </p>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('leads')}
              className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold text-xs transition-all shadow-sm flex items-center gap-2"
              id="dash-headline-cta"
            >
              <span>View Pipeline Deals</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. AI Report Summary Panel */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">AI Executive Intelligence</h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Powered by Gemini 3.6 Flash</p>
            </div>
          </div>

          <button
            onClick={fetchAiReportSummary}
            disabled={isAiLoading}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 text-xs font-medium"
            id="refresh-ai-summary-btn"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
          {isAiLoading ? (
            <div className="flex items-center gap-2 text-zinc-400 py-2">
              <Sparkles className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
              <span>Analyzing latest CRM period metrics...</span>
            </div>
          ) : (
            <p>{aiSummary}</p>
          )}
        </div>
      </div>

      {/* 3. Reusable KPI Summary Cards with simulated historical growth trends */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiSummaryCard
          id="kpi-arr-revenue"
          title="Total ARR Revenue"
          value={`$${(totalArr / 1000).toFixed(0)}k`}
          trendValue="+14.2%"
          trendLabel="vs last month"
          isPositive={true}
          icon={DollarSign}
          historicalPoints={[120, 135, 142, 160, 172, 184]}
          subText="8.2% above target"
        />

        <KpiSummaryCard
          id="kpi-active-pipeline"
          title="Active Pipeline"
          value={`$${(activeLeadsValue / 1000).toFixed(0)}k`}
          trendValue="+18.5%"
          trendLabel="vs last month"
          isPositive={true}
          icon={TrendingUp}
          historicalPoints={[320, 390, 410, 480, 520, 610]}
          subText={`${leads.length} active deal prospects`}
        />

        <KpiSummaryCard
          id="kpi-win-rate"
          title="Win Rate"
          value={`${conversionRate}%`}
          trendValue="+3.1%"
          trendLabel="vs last month"
          isPositive={true}
          icon={Target}
          historicalPoints={[28, 30, 31, 33, 34, 36.8]}
          subText="Top quartile SaaS benchmark"
        />

        <KpiSummaryCard
          id="kpi-active-accounts"
          title="Active Accounts"
          value={`${activeCustomersCount}`}
          trendValue="+12.0%"
          trendLabel="vs last month"
          isPositive={true}
          icon={Users}
          historicalPoints={[18, 20, 21, 23, 24, 28]}
          subText={`Avg ARR: $${(totalArr / (activeCustomersCount || 1) / 1000).toFixed(0)}k/acct`}
        />
      </div>

      {/* 4. Charts Row: Revenue Growth & Sales Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Revenue Growth Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Revenue Growth Trajectory</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Monthly recurring revenue ($k)</p>
            </div>

            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg">
              <button
                onClick={() => setTimeframe('monthly')}
                className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                  timeframe === 'monthly' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm' : 'text-zinc-500'
                }`}
                id="chart-timeframe-monthly"
              >
                Monthly
              </button>
              <button
                onClick={() => setTimeframe('yearly')}
                className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                  timeframe === 'yearly' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm' : 'text-zinc-500'
                }`}
                id="chart-timeframe-yearly"
              >
                Yearly
              </button>
            </div>
          </div>

          {/* Visual Bars Chart */}
          <div className="h-64 flex items-end justify-between gap-3 pt-6 px-2">
            {monthlyData.map((d, i) => {
              const heightPct = Math.round((d.revenue / 320) * 100);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="text-[10px] font-semibold text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    ${d.revenue}k
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800/80 rounded-lg h-48 flex items-end p-1 overflow-hidden">
                    <div 
                      style={{ height: `${heightPct}%` }}
                      className="w-full bg-zinc-900 dark:bg-zinc-100 group-hover:bg-indigo-600 dark:group-hover:bg-indigo-400 rounded transition-all duration-300"
                    />
                  </div>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sales Rep Performance Breakdown */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Quota Performance</h3>
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-900/50">
                Q3 Quota
              </span>
            </div>

            <div className="space-y-4">
              {salesRepsPerformance.map((rep, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <img src={rep.avatar} alt={rep.name} className="w-6 h-6 rounded-full object-cover ring-1 ring-zinc-300 dark:ring-zinc-700" />
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">{rep.name}</span>
                    </div>
                    <span className="font-semibold text-zinc-500 dark:text-zinc-400">
                      {rep.achieved} / {rep.quota}
                    </span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                    <div 
                      style={{ width: `${rep.pct}%` }}
                      className="bg-zinc-900 dark:bg-zinc-100 h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-6">
            <button
              onClick={() => onNavigate('tasks')}
              className="w-full py-2 px-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700/80 rounded-lg text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-center gap-2 transition-colors"
              id="dash-view-tasks-btn"
            >
              <span>Manage Team Tasks</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
        </>
      )}

    </div>
  );
};
