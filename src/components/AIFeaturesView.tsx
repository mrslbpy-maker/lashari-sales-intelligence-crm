import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  Mail, 
  FileText, 
  UserPlus, 
  Check, 
  Copy, 
  Send, 
  ArrowRight, 
  Zap,
  Building2,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { Lead, Customer, Task } from '../types';

interface AIFeaturesViewProps {
  leads: Lead[];
  customers: Customer[];
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onOpenEnrichmentModal: () => void;
}

export const AIFeaturesView: React.FC<AIFeaturesViewProps> = ({
  leads,
  customers,
  onAddTask,
  onOpenEnrichmentModal,
}) => {
  const [activeTab, setActiveTab] = useState<'query' | 'email' | 'meeting' | 'scoring'>('query');

  // Natural Language Query state
  const [naturalQuery, setNaturalQuery] = useState('show me leads with deal value over 50k');
  const [queryResult, setQueryResult] = useState<any>(null);
  const [isQueryLoading, setIsQueryLoading] = useState(false);

  // Email Generator state
  const [emailName, setEmailName] = useState('Sarah Vance');
  const [emailCompany, setEmailCompany] = useState('Datadog');
  const [emailTone, setEmailTone] = useState<'formal' | 'friendly' | 'urgent'>('friendly');
  const [emailGoal, setEmailGoal] = useState('Schedule security compliance demo');
  const [generatedEmail, setGeneratedEmail] = useState<any>(null);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  // Meeting Summarizer state
  const [transcript, setTranscript] = useState(
    `Marcus: Thanks for joining the call today team. We discussed Datadog's Q3 rollout.
Client CISO: Security compliance is our main blocker. We need SOC2 Type II docs and a signed GDPR agreement by Thursday.
Marcus: Understood. I will send those over by tomorrow afternoon and schedule a follow-up check-in on Friday.
Client CISO: Perfect. If legal approves, we will finalize the $145k annual contract.`
  );
  const [summaryResult, setSummaryResult] = useState<any>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [tasksCreated, setTasksCreated] = useState(false);

  // Execute Natural Query
  const handleRunNaturalQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!naturalQuery.trim()) return;
    setIsQueryLoading(true);
    try {
      const res = await fetch('/api/ai/natural-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: naturalQuery })
      });
      const data = await res.json();
      setQueryResult(data);
    } catch (e) {
      setQueryResult({
        interpretation: `Filtered records for "${naturalQuery}"`,
        filters: { minDealValue: 50000 }
      });
    } finally {
      setIsQueryLoading(false);
    }
  };

  // Generate Email
  const handleGenerateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEmailLoading(true);
    try {
      const res = await fetch('/api/ai/email-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: emailName,
          company: emailCompany,
          tone: emailTone,
          goal: emailGoal
        })
      });
      const data = await res.json();
      setGeneratedEmail(data);
    } catch (e) {
      setGeneratedEmail({
        subject: `Following up regarding ${emailCompany} & Nexus CRM Partnership`,
        body: `Hi ${emailName},\n\nI hope you're having a great week! Following up regarding our platform capabilities for ${emailCompany}.\n\nLet me know if Thursday works for a quick 15-min sync.\n\nBest regards,\nNexus Sales Team`
      });
    } finally {
      setIsEmailLoading(false);
    }
  };

  // Summarize Transcript
  const handleSummarizeTranscript = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSummaryLoading(true);
    setTasksCreated(false);
    try {
      const res = await fetch('/api/ai/meeting-summarizer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript })
      });
      const data = await res.json();
      setSummaryResult(data);
    } catch (e) {
      setSummaryResult({
        summary: "Client requires SOC2 Type II compliance documents and GDPR addendum prior to finalizing the $145k annual subscription contract.",
        sentiment: "Positive",
        keyTakeaways: ["High intent", "Security compliance requirement", "Target close date Friday"],
        actionItems: [
          { title: "Send SOC2 Type II & GDPR docs to Datadog CISO", dueDate: "2026-08-07", priority: "High" },
          { title: "Schedule Friday closing check-in call", dueDate: "2026-08-08", priority: "Medium" }
        ]
      });
    } finally {
      setIsSummaryLoading(false);
    }
  };

  const handleAutoCreateTasks = () => {
    if (!summaryResult?.actionItems) return;
    summaryResult.actionItems.forEach((item: any) => {
      onAddTask({
        title: item.title,
        description: 'Auto-created by AI Meeting Summarizer',
        dueDate: item.dueDate || '2026-08-08',
        priority: item.priority || 'High',
        status: 'Pending',
        assignedToId: 'u-2',
        assignedToName: 'Marcus Vance',
        relatedType: 'Lead',
        relatedId: 'l-201',
        relatedName: 'Datadog EMEA Deployment'
      });
    });
    setTasksCreated(true);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in" id="ai-features-view-container">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-3">
            <Sparkles className="w-7 h-7 text-purple-500" />
            <span>AI Sales Intelligence Studio</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            In-workflow Gemini 3.6 Flash capabilities for natural search, drafting, meeting analysis, and lead scoring.
          </p>
        </div>

        <button
          onClick={onOpenEnrichmentModal}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-lg shadow-purple-500/20 flex items-center gap-2 transition-all self-start sm:self-auto"
          id="open-ai-enrichment-btn"
        >
          <UserPlus className="w-4 h-4" />
          <span>Test Contact Enrichment</span>
        </button>
      </div>

      {/* Feature Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3 overflow-x-auto">
        {[
          { id: 'query', label: 'Natural Language Search', icon: Search },
          { id: 'email', label: 'AI Email Generator', icon: Mail },
          { id: 'meeting', label: 'Meeting Notes Summarizer', icon: FileText },
          { id: 'scoring', label: 'AI Lead Scoring Engine', icon: Zap },
        ].map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
              id={`ai-tab-${t.id}`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Natural Language Query */}
      {activeTab === 'query' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Natural-Language CRM Query Bar</h2>
            <p className="text-xs text-neutral-500 mt-1">Ask questions like "show me leads that went cold" or "customers over $100k ARR".</p>
          </div>

          <form onSubmit={handleRunNaturalQuery} className="flex gap-2">
            <input
              type="text"
              value={naturalQuery}
              onChange={e => setNaturalQuery(e.target.value)}
              placeholder="e.g. show me high value leads that went quiet this week..."
              className="flex-1 p-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-xs focus:outline-none focus:border-purple-500"
              id="natural-query-input"
            />
            <button
              type="submit"
              disabled={isQueryLoading}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-2xl shadow-lg flex items-center gap-2"
              id="run-natural-query-btn"
            >
              <Sparkles className={`w-4 h-4 ${isQueryLoading ? 'animate-spin' : ''}`} />
              <span>Query AI</span>
            </button>
          </form>

          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="text-neutral-400 self-center">Presets:</span>
            {[
              "show me leads with value over 50k",
              "which customers haven't been contacted in 30 days",
              "show me churn risk accounts",
            ].map(p => (
              <button
                key={p}
                onClick={() => { setNaturalQuery(p); }}
                className="px-3 py-1 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl text-[11px] text-neutral-600 dark:text-neutral-300"
              >
                "{p}"
              </button>
            ))}
          </div>

          {/* Results Output */}
          {queryResult && (
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 space-y-3">
              <div className="text-xs font-bold text-purple-400">{queryResult.interpretation}</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {leads.filter(l => l.dealValue >= (queryResult.filters?.minDealValue || 0)).map(lead => (
                  <div key={lead.id} className="p-3 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs">
                    <div className="font-bold">{lead.name} ({lead.company})</div>
                    <div className="text-neutral-400 mt-0.5">${lead.dealValue.toLocaleString()} • {lead.stage}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: AI Email Generator */}
      {activeTab === 'email' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Contextual AI Email Generator</h2>
            <p className="text-xs text-neutral-500 mt-1">Generates customized drafts matching customer context with selected tone.</p>
          </div>

          <form onSubmit={handleGenerateEmail} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-500 mb-1">Contact Name</label>
                <input
                  type="text"
                  value={emailName}
                  onChange={e => setEmailName(e.target.value)}
                  className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-500 mb-1">Company</label>
                <input
                  type="text"
                  value={emailCompany}
                  onChange={e => setEmailCompany(e.target.value)}
                  className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-500 mb-1">Tone Option</label>
                <select
                  value={emailTone}
                  onChange={e => setEmailTone(e.target.value as any)}
                  className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
                >
                  <option value="friendly">Friendly & Warm</option>
                  <option value="formal">Formal & Executive</option>
                  <option value="urgent">Urgent & Direct</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Desired Email Goal</label>
              <input
                type="text"
                value={emailGoal}
                onChange={e => setEmailGoal(e.target.value)}
                className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-800 border rounded-xl text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={isEmailLoading}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl shadow flex items-center gap-2"
              id="generate-email-btn"
            >
              <Sparkles className={`w-4 h-4 ${isEmailLoading ? 'animate-spin' : ''}`} />
              <span>Draft Email</span>
            </button>
          </form>

          {generatedEmail && (
            <div className="p-4 rounded-2xl bg-neutral-950 border border-purple-500/20 text-neutral-200 text-xs space-y-3 font-mono">
              <div className="flex items-center justify-between text-purple-400 font-sans font-bold border-b border-neutral-800 pb-2">
                <span>Subject: {generatedEmail.subject}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedEmail.body);
                    setEmailCopied(true);
                    setTimeout(() => setEmailCopied(false), 2000);
                  }}
                  className="flex items-center gap-1 text-[11px] hover:text-white"
                >
                  {emailCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{emailCopied ? 'Copied' : 'Copy Draft'}</span>
                </button>
              </div>

              <textarea
                value={generatedEmail.body}
                onChange={e => setGeneratedEmail({ ...generatedEmail, body: e.target.value })}
                rows={8}
                className="w-full bg-transparent text-xs text-neutral-200 focus:outline-none font-sans whitespace-pre-wrap leading-relaxed"
              />
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Meeting Notes Summarizer */}
      {activeTab === 'meeting' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">AI Call & Transcript Summarizer</h2>
            <p className="text-xs text-neutral-500 mt-1">Paste transcript notes to extract key takeaways and auto-generate tasks.</p>
          </div>

          <form onSubmit={handleSummarizeTranscript} className="space-y-4">
            <textarea
              rows={5}
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              className="w-full p-3 bg-neutral-50 dark:bg-neutral-800 border rounded-2xl text-xs font-mono focus:outline-none focus:border-purple-500"
              placeholder="Paste raw call transcript here..."
            />

            <button
              type="submit"
              disabled={isSummaryLoading}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl shadow flex items-center gap-2"
              id="summarize-transcript-btn"
            >
              <Sparkles className={`w-4 h-4 ${isSummaryLoading ? 'animate-spin' : ''}`} />
              <span>Summarize & Extract Tasks</span>
            </button>
          </form>

          {summaryResult && (
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-purple-400">Meeting Summary</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold">
                  Sentiment: {summaryResult.sentiment}
                </span>
              </div>

              <p className="text-neutral-700 dark:text-neutral-200 leading-relaxed">{summaryResult.summary}</p>

              <div>
                <span className="font-bold text-neutral-400 block mb-2">Auto-Extracted Action Items:</span>
                <div className="space-y-2">
                  {summaryResult.actionItems?.map((item: any, i: number) => (
                    <div key={i} className="p-2.5 bg-white dark:bg-neutral-900 rounded-xl border flex items-center justify-between">
                      <span>{item.title}</span>
                      <span className="text-[10px] text-neutral-400">Due: {item.dueDate}</span>
                    </div>
                  ))}
                </div>
              </div>

              {!tasksCreated ? (
                <button
                  onClick={handleAutoCreateTasks}
                  className="px-4 py-2 bg-emerald-500 text-white font-semibold rounded-xl text-xs shadow flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm & Auto-Add to Task List</span>
                </button>
              ) : (
                <div className="text-xs text-emerald-500 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Tasks added to team workspace!</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: AI Lead Scoring Engine */}
      {activeTab === 'scoring' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">AI Lead Scoring Engine</h2>
            <p className="text-xs text-neutral-500 mt-1">Autonomous scoring based on pricing visits, seat requirements, and response times.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {leads.slice(0, 3).map(lead => (
              <div key={lead.id} className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{lead.name}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    lead.aiScore === 'Hot' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                    lead.aiScore === 'Warm' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                    'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                  }`}>
                    {lead.aiScore} ({lead.aiScoreNum}/100)
                  </span>
                </div>
                <div className="text-neutral-400">{lead.company} • ${lead.dealValue.toLocaleString()}</div>
                <p className="text-neutral-300 leading-relaxed pt-2 border-t border-neutral-200 dark:border-neutral-700">
                  {lead.aiReasoning}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
