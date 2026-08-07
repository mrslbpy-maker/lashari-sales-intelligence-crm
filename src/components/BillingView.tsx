import React, { useState } from 'react';
import { CreditCard, Check, ShieldCheck, Download, Zap, Building2, ArrowRight } from 'lucide-react';
import { Invoice } from '../types';

interface BillingViewProps {
  invoices: Invoice[];
}

export const BillingView: React.FC<BillingViewProps> = ({ invoices }) => {
  const [selectedPlan, setSelectedPlan] = useState<'Starter' | 'Pro' | 'Enterprise'>('Pro');

  const plans = [
    {
      name: 'Starter',
      price: '$99',
      period: '/month',
      description: 'Ideal for early-stage sales teams getting started.',
      features: ['Up to 5 team members', '1,000 active customer records', 'Standard pipeline Kanban', 'Basic AI Email Drafting'],
    },
    {
      name: 'Pro',
      price: '$499',
      period: '/month',
      description: 'Full-featured revenue intelligence for funded SaaS companies.',
      features: ['Up to 25 team members', 'Unlimited customer records', 'Advanced AI Report Summaries', 'Natural-Language Query Bar', 'AI Meeting Notes Summarizer', '24/7 Priority Support'],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'Dedicated cloud infrastructure with custom SSO and SLA guarantees.',
      features: ['Unlimited team members', 'Custom data isolation', 'Custom AI fine-tuning', 'Dedicated RevOps Strategist', 'SOC2 Type II & HIPAA compliance'],
    },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto animate-fade-in" id="billing-view-container">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-3">
          <CreditCard className="w-7 h-7 text-emerald-500" />
          <span>Subscription & Billing</span>
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Manage your NexusCRM tier, payment methods, and invoice history.
        </p>
      </div>

      {/* Active Plan Indicator */}
      <div className="p-6 rounded-3xl bg-neutral-900 border border-neutral-800 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">Active Plan</div>
            <div className="text-xl font-bold">Nexus Enterprise Pro ($499/mo)</div>
            <div className="text-xs text-neutral-400 mt-0.5">Renews on September 1, 2026 via Visa ending in 4242</div>
          </div>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
          Active Subscription
        </span>
      </div>

      {/* Pricing Tiers Grid */}
      <div>
        <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 mb-4">Available SaaS Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map(p => {
            const isCurrent = selectedPlan === p.name;
            return (
              <div 
                key={p.name}
                className={`p-6 rounded-3xl border flex flex-col justify-between relative transition-all shadow-sm ${
                  p.popular 
                    ? 'bg-neutral-900 border-emerald-500 text-white' 
                    : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100'
                }`}
                id={`plan-card-${p.name}`}
              >
                {p.popular && (
                  <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-wider shadow">
                    Most Popular
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  <div className="text-3xl font-extrabold my-2">
                    {p.price} <span className="text-xs font-normal text-neutral-400">{p.period}</span>
                  </div>
                  <p className="text-xs text-neutral-400 mb-4 leading-relaxed">{p.description}</p>

                  <ul className="space-y-2.5 text-xs text-neutral-300 mb-6">
                    {p.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => setSelectedPlan(p.name as any)}
                  className={`w-full py-2.5 rounded-xl font-semibold text-xs transition-all ${
                    isCurrent
                      ? 'bg-emerald-500 text-white shadow-lg'
                      : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'
                  }`}
                  id={`select-plan-${p.name}`}
                >
                  {isCurrent ? 'Current Tier' : `Switch to ${p.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invoice History Table */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Invoice History</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-700 dark:text-neutral-300">
            <thead className="bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500 font-semibold uppercase text-[10px]">
              <tr>
                <th className="p-3">Invoice ID</th>
                <th className="p-3">Date</th>
                <th className="p-3">Plan</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {invoices.map(inv => (
                <tr key={inv.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                  <td className="p-3 font-mono font-bold text-neutral-900 dark:text-neutral-100">{inv.id}</td>
                  <td className="p-3">{inv.date}</td>
                  <td className="p-3">{inv.plan}</td>
                  <td className="p-3 font-bold">${inv.amount.toFixed(2)}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-semibold text-[10px]">
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button className="text-emerald-500 hover:underline flex items-center gap-1 justify-end ml-auto">
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
