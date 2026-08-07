import React, { useState } from 'react';
import { 
  Kanban, 
  Plus, 
  DollarSign, 
  Sparkles, 
  FileSpreadsheet, 
  Download,
  UserCheck, 
  MoreHorizontal, 
  ArrowRight, 
  Check, 
  X,
  Clock,
  AlertCircle
} from 'lucide-react';
import { Lead, LeadStage, AIScoreCategory } from '../types';
import { exportLeadsToExcel, exportLeadsToCSV } from '../utils/export';

interface LeadsKanbanViewProps {
  leads: Lead[];
  onUpdateLeadStage: (leadId: string, newStage: LeadStage) => void;
  onOpenAddLeadModal: () => void;
  onSelectLead: (lead: Lead) => void;
}

export const LeadsKanbanView: React.FC<LeadsKanbanViewProps> = ({
  leads,
  onUpdateLeadStage,
  onOpenAddLeadModal,
  onSelectLead,
}) => {
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);

  const stages: { id: LeadStage; label: string; color: string }[] = [
    { id: 'New', label: 'New Inbound', color: 'border-blue-500' },
    { id: 'Contacted', label: 'Contacted', color: 'border-purple-500' },
    { id: 'Qualified', label: 'Qualified Demo', color: 'border-amber-500' },
    { id: 'Proposal', label: 'Proposal / Review', color: 'border-indigo-500' },
    { id: 'Won', label: 'Closed Won', color: 'border-emerald-500' },
    { id: 'Lost', label: 'Closed Lost', color: 'border-red-500' },
  ];

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId);
    setDraggedLeadId(leadId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: LeadStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('text/plain') || draggedLeadId;
    if (leadId) {
      onUpdateLeadStage(leadId, targetStage);
    }
    setDraggedLeadId(null);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in" id="leads-kanban-view-container">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-3">
            <Kanban className="w-7 h-7 text-emerald-500" />
            <span>Leads Pipeline</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Drag-and-drop Kanban pipeline with real-time AI lead scoring and stage velocity tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportLeadsToCSV(leads)}
            className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2 transition-colors border border-zinc-200 dark:border-zinc-700"
            id="export-leads-csv-btn"
          >
            <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => exportLeadsToExcel(leads)}
            className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2 transition-colors border border-zinc-200 dark:border-zinc-700"
            id="export-leads-excel-btn"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={onOpenAddLeadModal}
            className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold text-xs shadow-sm flex items-center gap-2 transition-all"
            id="add-lead-btn"
          >
            <Plus className="w-4 h-4" />
            <span>Create Lead</span>
          </button>
        </div>
      </div>

      {/* Kanban Stages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
        {stages.map(stage => {
          const stageLeads = leads.filter(l => l.stage === stage.id);
          const stageTotalValue = stageLeads.reduce((acc, l) => acc + l.dealValue, 0);

          return (
            <div
              key={stage.id}
              onDragOver={handleDragOver}
              onDrop={e => handleDrop(e, stage.id)}
              className={`flex flex-col rounded-3xl bg-neutral-50 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 p-3 min-w-[240px] max-h-[calc(100vh-220px)] overflow-hidden shadow-sm ${stage.color} border-t-4`}
              id={`kanban-column-${stage.id}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
                <div>
                  <div className="text-xs font-bold text-neutral-800 dark:text-neutral-200">{stage.label}</div>
                  <div className="text-[10px] text-neutral-400 font-medium">
                    ${(stageTotalValue / 1000).toFixed(0)}k • {stageLeads.length} deals
                  </div>
                </div>
                <span className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-neutral-600 dark:text-neutral-300">
                  {stageLeads.length}
                </span>
              </div>

              {/* Cards Column */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {stageLeads.length === 0 ? (
                  <div className="p-6 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl text-center text-[11px] text-neutral-400">
                    Drop deals here
                  </div>
                ) : (
                  stageLeads.map(lead => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={e => handleDragStart(e, lead.id)}
                      onClick={() => onSelectLead(lead)}
                      className="p-3.5 rounded-2xl bg-white dark:bg-neutral-800/90 border border-neutral-200 dark:border-neutral-700/80 shadow-sm hover:shadow-md hover:border-emerald-500/40 transition-all cursor-grab active:cursor-grabbing group relative space-y-2.5"
                      id={`lead-card-${lead.id}`}
                    >
                      {/* Name & Company */}
                      <div>
                        <div className="font-bold text-xs text-neutral-900 dark:text-neutral-100 group-hover:text-emerald-500 transition-colors">
                          {lead.name}
                        </div>
                        <div className="text-[11px] text-neutral-400 mt-0.5">{lead.company}</div>
                      </div>

                      {/* Deal Value & Priority */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                          ${lead.dealValue.toLocaleString()}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                          lead.priority === 'High' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                          lead.priority === 'Medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                          'bg-neutral-100 dark:bg-neutral-700 text-neutral-400'
                        }`}>
                          {lead.priority}
                        </span>
                      </div>

                      {/* AI Score Badge */}
                      <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-700/50 text-[10px]">
                        <span className={`flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md ${
                          lead.aiScore === 'Hot' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                          lead.aiScore === 'Warm' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                          'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                        }`}>
                          <Sparkles className="w-3 h-3" />
                          <span>AI {lead.aiScore} ({lead.aiScoreNum})</span>
                        </span>

                        <span className="text-neutral-400 truncate max-w-[90px]" title={lead.ownerName}>
                          {lead.ownerName.split(' ')[0]}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
