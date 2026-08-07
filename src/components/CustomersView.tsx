import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Sparkles, 
  Edit3, 
  Check, 
  X, 
  MessageSquare, 
  ExternalLink, 
  Phone, 
  Mail, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import { Customer, Note, CustomerStatus } from '../types';
import { exportCustomersToExcel, exportCustomersToCSV } from '../utils/export';

interface CustomersViewProps {
  customers: Customer[];
  notes: Note[];
  onUpdateCustomer: (customer: Customer) => void;
  onAddNote: (entityId: string, content: string) => void;
  onOpenEnrichmentModal: (c: Partial<Customer>) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  notes,
  onUpdateCustomer,
  onAddNote,
  onOpenEnrichmentModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [savedView, setSavedView] = useState<'all' | 'high-val' | 'churn-risk' | 'recent'>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<keyof Customer | null>(null);
  const [editingValue, setEditingValue] = useState<any>('');

  // New Note state
  const [newNoteContent, setNewNoteContent] = useState('');

  // AI In-Context drawer state
  const [aiDrawerLoading, setAiDrawerLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<any>(null);

  // Filter logic
  const filteredCustomers = customers.filter(c => {
    const matchesQuery = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.industry.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesQuery) return false;

    if (savedView === 'high-val') return c.arr >= 100000;
    if (savedView === 'churn-risk') return c.status === 'Churn Risk';
    if (savedView === 'recent') return new Date(c.lastContacted) > new Date('2026-08-01');

    return true;
  });

  const handleStartInlineEdit = (customer: Customer, field: keyof Customer) => {
    setEditingId(customer.id);
    setEditingField(field);
    setEditingValue(customer[field]);
  };

  const handleSaveInlineEdit = (customer: Customer) => {
    if (!editingField) return;
    const updated = { ...customer, [editingField]: editingValue };
    onUpdateCustomer(updated);
    setEditingId(null);
    setEditingField(null);
  };

  const handleFetchInContextAI = async (customer: Customer) => {
    setAiDrawerLoading(true);
    try {
      const res = await fetch('/api/ai/in-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recordType: 'Customer',
          recordData: customer
        })
      });
      const data = await res.json();
      setAiSummary(data);
    } catch (e) {
      setAiSummary({
        summary: `${customer.company} maintains a $${customer.arr.toLocaleString()} ARR account. Current health score is ${customer.healthScore}%.`,
        recommendedAction: `Schedule Q3 executive relationship call.`,
        suggestedDraft: `Hi ${customer.name},\n\nHope you are having a productive week! I wanted to check in on ${customer.company}'s deployment targets.\n\nBest,`
      });
    } finally {
      setAiDrawerLoading(false);
    }
  };

  const handleOpenDetail = (customer: Customer) => {
    setSelectedCustomer(customer);
    setAiSummary(null);
    handleFetchInContextAI(customer);
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !newNoteContent.trim()) return;
    onAddNote(selectedCustomer.id, newNoteContent.trim());
    setNewNoteContent('');
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in" id="customers-view-container">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-3">
            <Building2 className="w-7 h-7 text-emerald-500" />
            <span>Customers Directory</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Keyboard-navigable, inline-editable customer database with live health scores.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCustomersToCSV(filteredCustomers)}
            className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2 transition-colors border border-zinc-200/80 dark:border-zinc-700/80"
            id="export-customers-csv-btn"
          >
            <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => exportCustomersToExcel(filteredCustomers)}
            className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2 transition-colors border border-zinc-200/80 dark:border-zinc-700/80"
            id="export-customers-excel-btn"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={() => onOpenEnrichmentModal({})}
            className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold text-xs shadow-sm flex items-center gap-2 transition-all"
            id="add-customer-btn"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* Saved Views & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
        
        {/* Saved Views Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: `All Accounts (${customers.length})` },
            { id: 'high-val', label: 'High Value ARR ($100k+)' },
            { id: 'churn-risk', label: 'Churn Risk' },
            { id: 'recent', label: 'Recently Contacted' },
          ].map(view => (
            <button
              key={view.id}
              onClick={() => setSavedView(view.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                savedView === view.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold shadow'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
              id={`saved-view-${view.id}`}
            >
              {view.label}
            </button>
          ))}
        </div>

        {/* Real-time Filter by search Text Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Filter by search (company name, account)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            id="customer-search-input"
          />
        </div>

      </div>

      {/* Fast, Inline-Editable Table */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-700 dark:text-neutral-300">
            <thead className="bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500 dark:text-neutral-400 font-semibold border-b border-neutral-200 dark:border-neutral-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Customer & Company</th>
                <th className="p-4">Status</th>
                <th className="p-4">Industry</th>
                <th className="p-4">ARR Revenue</th>
                <th className="p-4">Health Score</th>
                <th className="p-4">Owner</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-neutral-400">
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(customer => {
                  const isEditing = editingId === customer.id;
                  return (
                    <tr 
                      key={customer.id} 
                      className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors group cursor-pointer"
                      onClick={() => handleOpenDetail(customer)}
                      id={`customer-row-${customer.id}`}
                    >
                      {/* Name & Company */}
                      <td className="p-4">
                        <div className="font-bold text-neutral-900 dark:text-neutral-100">{customer.name}</div>
                        <div className="text-[11px] text-neutral-400">{customer.company} • {customer.email}</div>
                      </td>

                      {/* Status */}
                      <td className="p-4" onClick={e => e.stopPropagation()}>
                        {isEditing && editingField === 'status' ? (
                          <div className="flex items-center gap-1">
                            <select
                              value={editingValue}
                              onChange={e => setEditingValue(e.target.value)}
                              className="bg-neutral-100 dark:bg-neutral-800 border rounded px-1 py-0.5 text-xs"
                            >
                              <option value="Active">Active</option>
                              <option value="Churn Risk">Churn Risk</option>
                              <option value="Onboarding">Onboarding</option>
                              <option value="Inactive">Inactive</option>
                            </select>
                            <button onClick={() => handleSaveInlineEdit(customer)} className="text-emerald-500"><Check className="w-3.5 h-3.5" /></button>
                          </div>
                        ) : (
                          <span 
                            onClick={() => handleStartInlineEdit(customer, 'status')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                              customer.status === 'Active' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' :
                              customer.status === 'Churn Risk' ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 animate-pulse' :
                              customer.status === 'Onboarding' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' :
                              'bg-neutral-100 text-neutral-500 border-neutral-300'
                            }`}
                          >
                            {customer.status}
                          </span>
                        )}
                      </td>

                      {/* Industry */}
                      <td className="p-4 font-medium">{customer.industry}</td>

                      {/* ARR */}
                      <td className="p-4 font-bold text-neutral-900 dark:text-neutral-100" onClick={e => e.stopPropagation()}>
                        {isEditing && editingField === 'arr' ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={editingValue}
                              onChange={e => setEditingValue(Number(e.target.value))}
                              className="w-20 bg-neutral-100 dark:bg-neutral-800 border rounded px-1 py-0.5 text-xs"
                            />
                            <button onClick={() => handleSaveInlineEdit(customer)} className="text-emerald-500"><Check className="w-3.5 h-3.5" /></button>
                          </div>
                        ) : (
                          <span onClick={() => handleStartInlineEdit(customer, 'arr')} className="hover:underline hover:text-emerald-500">
                            ${customer.arr.toLocaleString()}
                          </span>
                        )}
                      </td>

                      {/* Health Score */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                            <div 
                              style={{ width: `${customer.healthScore}%` }}
                              className={`h-full rounded-full ${
                                customer.healthScore > 80 ? 'bg-emerald-500' :
                                customer.healthScore > 50 ? 'bg-amber-500' : 'bg-red-500'
                              }`}
                            />
                          </div>
                          <span className="font-semibold text-[11px]">{customer.healthScore}%</span>
                        </div>
                      </td>

                      {/* Owner */}
                      <td className="p-4 text-neutral-500 dark:text-neutral-400">{customer.ownerName}</td>

                      {/* Actions */}
                      <td className="p-4 text-right" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => handleOpenDetail(customer)}
                          className="p-1.5 text-neutral-400 hover:text-emerald-500 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          title="Open Detail View"
                          id={`open-detail-${customer.id}`}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Drawer / Side View */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in" id="customer-detail-drawer" onClick={() => setSelectedCustomer(null)}>
          <div 
            className="w-full max-w-xl bg-white dark:bg-neutral-900 h-full overflow-y-auto border-l border-neutral-200 dark:border-neutral-800 p-6 space-y-6 text-neutral-900 dark:text-neutral-100 relative shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">Customer Profile</span>
                <h2 className="text-2xl font-extrabold">{selectedCustomer.name}</h2>
                <p className="text-xs text-neutral-500">{selectedCustomer.company} • {selectedCustomer.industry}</p>
              </div>

              <button onClick={() => setSelectedCustomer(null)} className="p-2 text-neutral-400 hover:text-neutral-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* In-Context AI Summary Panel */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-900/10 via-neutral-900 to-neutral-900 border border-purple-500/20 text-xs space-y-3">
              <div className="flex items-center gap-2 text-purple-400 font-bold">
                <Sparkles className="w-4 h-4" />
                <span>AI Relationship Intelligence</span>
              </div>

              {aiDrawerLoading ? (
                <div className="text-neutral-400 flex items-center gap-2 py-2">
                  <Sparkles className="w-3.5 h-3.5 animate-spin text-purple-400" />
                  <span>Generating relationship summary and next best action...</span>
                </div>
              ) : aiSummary ? (
                <div className="space-y-2 text-neutral-300">
                  <p><strong>Summary:</strong> {aiSummary.summary}</p>
                  <p><strong>Recommended Action:</strong> {aiSummary.recommendedAction}</p>
                  
                  {aiSummary.suggestedDraft && (
                    <div className="mt-2 p-3 bg-neutral-950/80 rounded-xl border border-neutral-800 text-[11px] font-mono text-neutral-300">
                      <div className="text-[10px] text-purple-400 font-sans font-bold uppercase mb-1">Suggested Follow-up Email</div>
                      <pre className="whitespace-pre-wrap font-sans text-xs">{aiSummary.suggestedDraft}</pre>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-neutral-50 dark:bg-neutral-800/60 rounded-xl border border-neutral-200 dark:border-neutral-700/60">
                <div className="text-[10px] text-neutral-400 uppercase font-semibold">ARR Value</div>
                <div className="text-base font-bold text-emerald-500 mt-1">${selectedCustomer.arr.toLocaleString()}</div>
              </div>
              <div className="p-3 bg-neutral-50 dark:bg-neutral-800/60 rounded-xl border border-neutral-200 dark:border-neutral-700/60">
                <div className="text-[10px] text-neutral-400 uppercase font-semibold">Health Score</div>
                <div className="text-base font-bold text-blue-500 mt-1">{selectedCustomer.healthScore}%</div>
              </div>
              <div className="p-3 bg-neutral-50 dark:bg-neutral-800/60 rounded-xl border border-neutral-200 dark:border-neutral-700/60">
                <div className="text-[10px] text-neutral-400 uppercase font-semibold">Account Owner</div>
                <div className="text-xs font-bold text-neutral-300 mt-1 truncate">{selectedCustomer.ownerName}</div>
              </div>
            </div>

            {/* Notes Section */}
            <div>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-500" />
                <span>Account Notes ({notes.filter(n => n.entityId === selectedCustomer.id).length})</span>
              </h3>

              {/* Add Note Form */}
              <form onSubmit={handleAddNoteSubmit} className="mb-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Attach a timestamped note..."
                  value={newNoteContent}
                  onChange={e => setNewNoteContent(e.target.value)}
                  className="flex-1 px-3 py-2 bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  id="add-note-drawer-input"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow"
                  id="add-note-drawer-btn"
                >
                  Post
                </button>
              </form>

              {/* Notes List */}
              <div className="space-y-3">
                {notes.filter(n => n.entityId === selectedCustomer.id).map(note => (
                  <div key={note.id} className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 text-xs">
                    <div className="flex items-center justify-between text-neutral-400 text-[10px] mb-1">
                      <span className="font-semibold text-neutral-300">{note.authorName}</span>
                      <span>{new Date(note.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-neutral-200 leading-relaxed">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
