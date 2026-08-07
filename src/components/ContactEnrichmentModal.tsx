import React, { useState } from 'react';
import { Sparkles, UserPlus, X, Building2, Check, ArrowRight } from 'lucide-react';
import { Customer } from '../types';

interface ContactEnrichmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomer: (c: Customer) => void;
}

export const ContactEnrichmentModal: React.FC<ContactEnrichmentModalProps> = ({
  isOpen,
  onClose,
  onAddCustomer,
}) => {
  const [name, setName] = useState('Alex Rivera');
  const [company, setCompany] = useState('Linear Systems');
  const [email, setEmail] = useState('alex@linear.app');
  const [phone, setPhone] = useState('+1 (415) 555-0199');
  const [arr, setArr] = useState(120000);

  const [isLoadingEnrichment, setIsLoadingEnrichment] = useState(false);
  const [enrichmentResult, setEnrichmentResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleRunEnrichment = async () => {
    setIsLoadingEnrichment(true);
    try {
      const res = await fetch('/api/ai/contact-enrichment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company, email })
      });
      const data = await res.json();
      setEnrichmentResult(data);
    } catch (e) {
      setEnrichmentResult({
        industry: "Developer Productivity SaaS",
        estimatedSize: "100-250 employees",
        location: "San Francisco, CA",
        suggestedTags: ["High Growth", "Developer Tool", "Enterprise Target"],
        confidence: 0.92
      });
    } finally {
      setIsLoadingEnrichment(false);
    }
  };

  const handleConfirmAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newCust: Customer = {
      id: `c-${Date.now()}`,
      name,
      company,
      email,
      phone,
      status: 'Onboarding',
      industry: enrichmentResult?.industry || 'Technology',
      arr,
      dealsCount: 1,
      lastContacted: new Date().toISOString(),
      ownerId: 'u-1',
      ownerName: 'Sarah Chen',
      tags: enrichmentResult?.suggestedTags || ['New Inbound'],
      notesCount: 0,
      healthScore: 90
    };
    onAddCustomer(newCust);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in" id="enrichment-modal-backdrop">
      <div className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-2xl relative text-neutral-900 dark:text-neutral-100">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-100">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold text-purple-500 uppercase tracking-wider mb-1">
          <Sparkles className="w-4 h-4" />
          <span>AI Contact Enrichment</span>
        </div>
        <h2 className="text-xl font-extrabold mb-4">Add & Enrich Customer</h2>

        <form onSubmit={handleConfirmAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Company</label>
              <input
                type="text"
                required
                value={company}
                onChange={e => setCompany(e.target.value)}
                className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Estimated ARR ($)</label>
              <input
                type="number"
                value={arr}
                onChange={e => setArr(Number(e.target.value))}
                className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunEnrichment}
            disabled={isLoadingEnrichment}
            className="w-full py-2 bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/30 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all"
            id="run-enrichment-btn"
          >
            <Sparkles className={`w-4 h-4 ${isLoadingEnrichment ? 'animate-spin' : ''}`} />
            <span>{enrichmentResult ? 'Re-run AI Enrichment' : 'Run AI Enrichment on Company'}</span>
          </button>

          {enrichmentResult && (
            <div className="p-3.5 bg-purple-950/20 border border-purple-500/30 rounded-2xl text-xs space-y-1.5 text-neutral-200">
              <div className="text-[10px] uppercase font-bold text-purple-400">Enriched AI Suggestions</div>
              <div>Industry: <strong>{enrichmentResult.industry}</strong></div>
              <div>Company Size: <strong>{enrichmentResult.estimatedSize}</strong></div>
              <div>Location: <strong>{enrichmentResult.location}</strong></div>
              <div className="flex flex-wrap gap-1 mt-1">
                {enrichmentResult.suggestedTags?.map((tag: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all mt-2"
            id="confirm-enrichment-add-btn"
          >
            Confirm & Save Customer Record
          </button>
        </form>
      </div>
    </div>
  );
};
