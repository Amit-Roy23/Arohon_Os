import {
  Role,
  DepartmentCode,
  ProjectStatus,
  TaskStatus,
  TaskPriority,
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
  departmentId?: string | null;
  department?: IDepartment | null;
  avatarUrl?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  isActive: boolean;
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

export interface ITask {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  project?: IProject;
  departmentId: string;
  department?: IDepartment;
  assigneeId?: string | null;
  assignee?: IUser | null;
  creatorId: string;
  creator?: IUser;
  dueDate?: Date | null;
  estimatedHours?: number | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITaskAttachment {
  id: string;
  taskId: string;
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
  activeProjects: number;
  totalTasksToday: number;
  overdueTasksCount: number;
  departmentBreakdown: {
    departmentId: string;
    departmentName: string;
    departmentCode: DepartmentCode;
    activeProjects: number;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    activeMembers: number;
  }[];
  recentActivity: {
    id: string;
    action: string;
    entity: string;
    entityId: string;
    userName: string;
    userAvatar?: string | null;
    timestamp: Date;
  }[];
}

export interface IManagerDepartmentStats {
  departmentId: string;
  departmentName: string;
  departmentCode: DepartmentCode;
  totalTeamMembers: number;
  activeProjectsCount: number;
  tasksByStatus: Record<TaskStatus, number>;
  tasksByPriority: Record<TaskPriority, number>;
  upcomingDeadlines: ITask[];
  overdueTasks: ITask[];
}
