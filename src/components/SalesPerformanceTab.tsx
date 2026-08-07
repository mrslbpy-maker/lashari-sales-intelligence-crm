import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid, 
  ComposedChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  Clock, 
  Award, 
  CheckCircle2, 
  BarChart3, 
  Zap, 
  Users,
  Calendar,
  Filter
} from 'lucide-react';
import { User } from '../types';

interface SalesPerformanceTabProps {
  users?: User[];
}

// Simulated historical monthly performance data
const monthlyWinRatesAndCycle = [
  { month: 'Jan', winRate: 26.5, targetRate: 30.0, avgCycleDays: 34.2, closedDeals: 18 },
  { month: 'Feb', winRate: 28.1, targetRate: 30.0, avgCycleDays: 31.8, closedDeals: 22 },
  { month: 'Mar', winRate: 29.4, targetRate: 30.0, avgCycleDays: 29.5, closedDeals: 27 },
  { month: 'Apr', winRate: 31.0, targetRate: 30.0, avgCycleDays: 27.2, closedDeals: 31 },
  { month: 'May', winRate: 33.2, targetRate: 30.0, avgCycleDays: 25.8, closedDeals: 36 },
  { month: 'Jun', winRate: 32.8, targetRate: 30.0, avgCycleDays: 24.1, closedDeals: 34 },
  { month: 'Jul', winRate: 35.1, targetRate: 30.0, avgCycleDays: 23.5, closedDeals: 39 },
  { month: 'Aug', winRate: 36.8, targetRate: 30.0, avgCycleDays: 22.1, closedDeals: 44 },
];

// Per-rep comparison data
const repPerformanceData = [
  { name: 'Sarah Chen', winRate: 88, avgCycleDays: 18, totalDeals: 32, revenue: 2180000 },
  { name: 'Marcus Vance', winRate: 82, avgCycleDays: 24, totalDeals: 24, revenue: 980000 },
  { name: 'Elena Rostova', winRate: 84, avgCycleDays: 21, totalDeals: 19, revenue: 420000 },
  { name: 'David Miller', winRate: 76, avgCycleDays: 28, totalDeals: 15, revenue: 310000 },
];

export const SalesPerformanceTab: React.FC<SalesPerformanceTabProps> = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'6m' | '1y' | 'ytd'>('6m');
  const [selectedMetric, setSelectedMetric] = useState<'all' | 'winrate' | 'cycle'>('all');

  return (
    <div className="space-y-6 animate-fade-in" id="sales-performance-tab-root">
      
      {/* Tab Sub-Header / Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Sales Performance Analytics & Velocity</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Team win rate progression, average deal cycle length, and individual rep efficiency benchmarks.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
            {(['6m', '1y', 'ytd'] as const).map(p => (
              <button
                key={p}
                onClick={() => setSelectedPeriod(p)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase transition-all ${
                  selectedPeriod === p
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
                id={`perf-period-${p}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top Velocity Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Avg Team Win Rate
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold mt-3 text-zinc-900 dark:text-zinc-100 tracking-tight">
            36.8%
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-semibold">
            <span>+10.3% vs Q1 baseline</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Avg Cycle Duration
            </span>
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold mt-3 text-zinc-900 dark:text-zinc-100 tracking-tight">
            22.1 Days
          </div>
          <div className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-semibold">
            <span>-12.1 days faster YoY</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Closed Deals YTD
            </span>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold mt-3 text-zinc-900 dark:text-zinc-100 tracking-tight">
            231 Deals
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-2 font-medium">
            <span>Avg Deal Size: $42.5k</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Top Velocity Rep
            </span>
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold mt-3 text-zinc-900 dark:text-zinc-100 tracking-tight">
            Sarah Chen
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-2 font-medium">
            <span>88% Win Rate • 18d Avg Cycle</span>
          </div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Team Win Rates Over Time */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Team Win Rate Trend (%)
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Monthly win rate trajectory vs 30% target benchmark
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-900/50">
              36.8% Current
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyWinRatesAndCycle} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" />
                <XAxis dataKey="month" stroke="currentColor" className="text-zinc-400 text-xs" tickLine={false} />
                <YAxis domain={[20, 45]} stroke="currentColor" className="text-zinc-400 text-xs" tickLine={false} unit="%" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(24, 24, 27, 0.95)', 
                    borderColor: 'rgba(63, 63, 70, 0.8)', 
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  formatter={(val: any) => [`${val}%`, 'Win Rate']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line 
                  type="monotone" 
                  dataKey="winRate" 
                  name="Team Win Rate (%)" 
                  stroke="#4F46E5" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#4F46E5' }} 
                  activeDot={{ r: 6 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="targetRate" 
                  name="Target Benchmark (30%)" 
                  stroke="#10B981" 
                  strokeWidth={2} 
                  strokeDasharray="4 4" 
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Average Deal Cycle Duration Over Time */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Avg Deal Cycle Duration (Days)
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Average calendar days from prospect lead creation to closed-won
              </p>
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 rounded-full border border-indigo-200 dark:border-indigo-900/50">
              -12.1 Days
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyWinRatesAndCycle} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" />
                <XAxis dataKey="month" stroke="currentColor" className="text-zinc-400 text-xs" tickLine={false} />
                <YAxis domain={[0, 40]} stroke="currentColor" className="text-zinc-400 text-xs" tickLine={false} unit="d" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(24, 24, 27, 0.95)', 
                    borderColor: 'rgba(63, 63, 70, 0.8)', 
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  formatter={(val: any) => [`${val} days`, 'Avg Cycle Duration']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar 
                  dataKey="avgCycleDays" 
                  name="Avg Cycle Duration (Days)" 
                  fill="#6366F1" 
                  radius={[6, 6, 0, 0]} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Chart 3: Individual Sales Rep Efficiency Matrix */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Sales Representative Efficiency Benchmark Matrix</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Comparing individual Win Rate (%) against Average Deal Cycle Duration (Days)
            </p>
          </div>
        </div>

        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={repPerformanceData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" />
              <XAxis dataKey="name" stroke="currentColor" className="text-zinc-400 text-xs" tickLine={false} />
              <YAxis yAxisId="left" orientation="left" stroke="#10B981" className="text-xs" tickLine={false} unit="%" domain={[0, 100]} />
              <YAxis yAxisId="right" orientation="right" stroke="#F59E0B" className="text-xs" tickLine={false} unit="d" domain={[0, 40]} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(24, 24, 27, 0.95)', 
                  borderColor: 'rgba(63, 63, 70, 0.8)', 
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px'
                }} 
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar yAxisId="left" dataKey="winRate" name="Historical Win Rate (%)" fill="#10B981" radius={[6, 6, 0, 0]} />
              <Bar yAxisId="right" dataKey="avgCycleDays" name="Avg Deal Cycle (Days)" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
