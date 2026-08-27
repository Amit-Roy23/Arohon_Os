import {
  Role,
  AccountStatus,
  EmployeeRole,
  DepartmentCode,
  ProjectStatus,
  TaskPriority,
  WorkItemType,
  WorkItemStatus,
  AttachmentType,
  AttendanceStatus,
  LivePresenceStatus,
} from './enums';

export interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  jobRole?: EmployeeRole | null;
  accountStatus: AccountStatus;
  departmentId?: string | null;
  department?: IDepartment | null;
  avatarUrl?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  isActive: boolean;
  approvedById?: string | null;
  approvedBy?: IUser | null;
  approvedAt?: Date | null;
  rejectionReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEmployeeRoster {
  id: string;
  name: string;
  email: string;
  expectedRole: EmployeeRole;
  departmentCode: DepartmentCode;
  notes?: string | null;
  isClaimed: boolean;
  claimedUserId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDepartment {
  id: string;
  name: string;
  code: DepartmentCode;
  description?: string | null;
  color?: string | null;
  icon?: string | null;
  createdAt: Date;
  updatedAt: Date;
  users?: IUser[];
  _count?: {
    users?: number;
    projects?: number;
    workItems?: number;
  };
}

export interface IClient {
  id: string;
  name: string;
  companyName?: string | null;
  email: string;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProject {
  id: string;
  title: string;
  code: string;
  description?: string | null;
  status: ProjectStatus;
  clientId: string;
  client?: IClient;
  departmentId: string;
  department?: IDepartment;
  startDate?: Date | null;
  dueDate?: Date | null;
  budget?: number | null;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWorkItem {
  id: string;
  type: WorkItemType;
  status: WorkItemStatus;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  dueDate?: Date | null;
  estimatedHours?: number | null;
  order: number;

  projectId?: string | null;
  project?: IProject | null;

  departmentId: string;
  department?: IDepartment;

  assigneeId?: string | null;
  assignee?: IUser | null;
  creatorId: string;
  creator?: IUser;

  // Role-specific fields
  contactName?: string | null;
  phone?: string | null;
  callPurpose?: string | null;
  callNotes?: string | null;
  platform?: string | null;
  requestedBy?: string | null;
  metadata?: any;

  comments?: IWorkItemComment[];
  attachments?: IWorkItemAttachment[];
  _count?: {
    comments?: number;
  };

  createdAt: Date;
  updatedAt: Date;
}

// Alias for backwards compatibility
export type ITask = IWorkItem;

export interface IWorkItemComment {
  id: string;
  workItemId: string;
  authorId: string;
  author?: IUser;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWorkItemAttachment {
  id: string;
  workItemId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl: string;
  storageKey: string;
  attachmentType: AttachmentType;
  uploaderId: string;
  createdAt: Date;
}

export interface IBossDashboardStats {
  totalEmployees: number;
  totalProjects: number;
  activeProjects: number;
  totalWorkItems: number;
  totalRosterCount: number;
  pendingApprovalsCount: number;
  overdueWorkItemsCount: number;
  workItemsByStatus: Record<string, number>;
  workItemsByType: Record<WorkItemType, number>;
  overdueWorkItems: IWorkItem[];
  departmentBreakdown: {
    departmentId: string;
    departmentName: string;
    departmentCode: DepartmentCode;
    activeProjects: number;
    totalWorkItems: number;
    completedWorkItems: number;
    overdueWorkItems: number;
    activeMembers: number;
  }[];
}

export interface IManagerDepartmentStats {
  departmentId: string;
  departmentName: string;
  departmentCode: DepartmentCode;
  totalTeamMembers: number;
  pendingApprovalsCount: number;
  activeProjectsCount: number;
  workItemsByStatus: Record<string, number>;
  workItemsByType: Record<WorkItemType, number>;
  upcomingDeadlines: IWorkItem[];
  overdueWorkItems: IWorkItem[];
}

export interface IPendingApprovalUser extends IUser {
  matchesRoster: boolean;
  rosterMatch?: IEmployeeRoster | null;
}
