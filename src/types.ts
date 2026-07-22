export type Category = 'Technical' | 'Billing' | 'Service' | 'Product' | 'Infrastructure' | 'Other';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'Open' | 'Assigned' | 'In Progress' | 'Resolved' | 'Closed' | 'Rejected';
export type Role = 'STUDENT' | 'FACULTY' | 'SUPPORT_AGENT' | 'ADMIN';

export interface StatusHistory {
  id: string;
  status: Status;
  updatedBy: string;
  timestamp: string;
  note: string;
}

export interface Feedback {
  id: string;
  complaintId: string;
  rating: number; // 1 to 5
  comments: string;
  submittedAt: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  status: Status;
  createdBy: string;
  userEmail: string;
  assignedTo: string;
  resolutionNote: string;
  createdAt: string;
  updatedAt: string;
  slaHours: number;
  statusHistory: StatusHistory[];
  feedback?: Feedback;
}

export interface User {
  userId: string;
  username: string;
  fullName: string;
  email: string;
  role: Role;
  phone?: string;
  department?: string;
  studentId?: string;
  academicYear?: string;
  bio?: string;
  notifyEmail?: boolean;
  notifySms?: boolean;
}

export interface AICategorizationResult {
  category: Category;
  priority: Priority;
  suggestedTitle: string;
  reasoning: string;
}
