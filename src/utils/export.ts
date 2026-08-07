import * as XLSX from 'xlsx';
import { Customer, Lead, Task } from '../types';

export function exportCustomersToCSV(customers: Customer[]) {
  const headers = ['Customer Name', 'Company', 'Email', 'Phone', 'Status', 'Industry', 'ARR ($)', 'Deals Count', 'Health Score', 'Account Owner', 'Last Contacted'];
  const rows = customers.map(c => [
    `"${(c.name || '').replace(/"/g, '""')}"`,
    `"${(c.company || '').replace(/"/g, '""')}"`,
    `"${(c.email || '').replace(/"/g, '""')}"`,
    `"${(c.phone || '').replace(/"/g, '""')}"`,
    `"${c.status}"`,
    `"${c.industry}"`,
    c.arr,
    c.dealsCount,
    c.healthScore,
    `"${(c.ownerName || '').replace(/"/g, '""')}"`,
    `"${new Date(c.lastContacted).toLocaleDateString()}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `LashariCRM_Customers_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportLeadsToCSV(leads: Lead[]) {
  const headers = ['Lead Name', 'Company', 'Email', 'Phone', 'Stage', 'Deal Value ($)', 'Priority', 'AI Score Category', 'AI Score (0-100)', 'AI Reasoning', 'Lead Owner', 'Estimated Close Date', 'Source'];
  const rows = leads.map(l => [
    `"${(l.name || '').replace(/"/g, '""')}"`,
    `"${(l.company || '').replace(/"/g, '""')}"`,
    `"${(l.email || '').replace(/"/g, '""')}"`,
    `"${(l.phone || '').replace(/"/g, '""')}"`,
    `"${l.stage}"`,
    l.dealValue,
    `"${l.priority}"`,
    `"${l.aiScore}"`,
    l.aiScoreNum,
    `"${(l.aiReasoning || '').replace(/"/g, '""')}"`,
    `"${(l.ownerName || '').replace(/"/g, '""')}"`,
    `"${l.estimatedCloseDate}"`,
    `"${l.source}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `LashariCRM_Pipeline_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportCustomersToExcel(customers: Customer[]) {
  const data = customers.map(c => ({
    'Customer Name': c.name,
    'Company': c.company,
    'Email': c.email,
    'Phone': c.phone,
    'Status': c.status,
    'Industry': c.industry,
    'ARR ($)': c.arr,
    'Deals Count': c.dealsCount,
    'Health Score': c.healthScore,
    'Account Owner': c.ownerName,
    'Last Contacted': new Date(c.lastContacted).toLocaleDateString()
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
  XLSX.writeFile(workbook, `NexusCRM_Customers_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportLeadsToExcel(leads: Lead[]) {
  const data = leads.map(l => ({
    'Lead Name': l.name,
    'Company': l.company,
    'Email': l.email,
    'Phone': l.phone,
    'Stage': l.stage,
    'Deal Value ($)': l.dealValue,
    'Priority': l.priority,
    'AI Score Category': l.aiScore,
    'AI Score (0-100)': l.aiScoreNum,
    'AI Reasoning': l.aiReasoning,
    'Lead Owner': l.ownerName,
    'Estimated Close Date': l.estimatedCloseDate,
    'Source': l.source
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Pipeline_Leads');
  XLSX.writeFile(workbook, `NexusCRM_Pipeline_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportTasksToExcel(tasks: Task[]) {
  const data = tasks.map(t => ({
    'Task Title': t.title,
    'Description': t.description,
    'Due Date': t.dueDate,
    'Priority': t.priority,
    'Status': t.status,
    'Assigned To': t.assignedToName,
    'Related Record': `${t.relatedType}: ${t.relatedName}`
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tasks');
  XLSX.writeFile(workbook, `NexusCRM_Tasks_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function triggerPrintPDFReport(title: string) {
  window.print();
}
