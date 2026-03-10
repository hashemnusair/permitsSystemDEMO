export type Department = 'Plumbing' | 'Electrical' | 'HVAC';

export type PermitStatus =
  | 'Pending'
  | 'In Review'
  | 'Approved'
  | 'Rejected'
  | 'Expired'
  | 'Inspection Scheduled'
  | 'Closed';

export type State = 'Virginia' | 'Maryland' | 'DC';

export interface Attachment {
  id: string;
  filename: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  isSystem?: boolean;
}

export interface Permit {
  id: string;
  jobNumber: string;
  permitNumber: string;
  department: Department;
  status: PermitStatus;
  county: string;
  state: State;
  address: string;
  applicantName: string;
  contractorName?: string;
  inspectionDate?: string;
  submittedDate: string;
  lastUpdated: string;
  notes?: string;
  attachments?: Attachment[];
  comments?: Comment[];
  isArchived: boolean;
}

export interface PermitFilter {
  search?: string;
  department?: Department;
  state?: State;
  county?: string;
  status?: PermitStatus;
  dateFrom?: string;
  dateTo?: string;
  isArchived?: boolean;
  sortBy?: 'dateNewest' | 'dateOldest' | 'jobNumber' | 'county';
  page?: number;
  perPage?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  username: string;
  role: 'admin' | 'staff';
}

export interface AuthUser {
  userId: string;
  name: string;
  role: 'admin' | 'staff';
}

export interface PermitStats {
  totalActive: number;
  inspectionsThisWeek: number;
  pendingApproval: number;
  closedThisMonth: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}
