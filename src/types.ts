export type UserRole = 'Admin' | 'Manager' | 'Employee';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  department: string;
  title: string;
  quota: number; // Annual or quarterly quota target
  achieved: number;
}

export type CustomerStatus = 'Active' | 'Churn Risk' | 'Inactive' | 'Onboarding';

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  industry: string;
  arr: number; // Annual Recurring Revenue
  dealsCount: number;
  lastContacted: string; // ISO date
  ownerId: string;
  ownerName: string;
  tags: string[];
  notesCount: number;
  healthScore: number; // 0-100
}

export type LeadStage = 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Won' | 'Lost';
export type Priority = 'Low' | 'Medium' | 'High';
export type AIScoreCategory = 'Hot' | 'Warm' | 'Cold';

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: LeadStage;
  dealValue: number;
  priority: Priority;
  aiScore: AIScoreCategory;
  aiScoreNum: number; // 0-100
  aiReasoning: string;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  lastActivity: string;
  estimatedCloseDate: string;
  source: string;
  notes?: string;
}

export type TaskStatus = 'Pending' | 'Completed' | 'Overdue';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  status: TaskStatus;
  assignedToId: string;
  assignedToName: string;
  relatedType: 'Customer' | 'Lead';
  relatedId: string;
  relatedName: string;
}

export interface Note {
  id: string;
  entityType: 'Customer' | 'Lead';
  entityId: string;
  content: string;
  authorName: string;
  authorAvatar: string;
  createdAt: string;
  tags?: string[];
}

export interface FollowUp {
  id: string;
  entityType: 'Customer' | 'Lead';
  entityId: string;
  entityName: string;
  company: string;
  scheduledAt: string; // YYYY-MM-DDTHH:mm
  type: 'Call' | 'Email' | 'Meeting' | 'Demo';
  status: 'Upcoming' | 'Completed';
  notes: string;
}

export interface ActivityLogItem {
  id: string;
  entityType: 'Customer' | 'Lead' | 'Task' | 'System';
  entityId: string;
  entityName: string;
  action: string;
  description: string;
  performedBy: 'User' | 'AI Assistant' | 'Automation';
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'lead' | 'task' | 'followup' | 'ai';
  timestamp: string;
  read: boolean;
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Failed';
  downloadUrl: string;
  plan: string;
}
