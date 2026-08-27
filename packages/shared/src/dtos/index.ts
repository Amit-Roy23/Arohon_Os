import {
  Role,
  AccountStatus,
  EmployeeRole,
  DepartmentCode,
  ProjectStatus,
  TaskPriority,
  WorkItemType,
  WorkItemStatus,
} from '../enums';

export interface LoginDto {
  email: string;
  password: string;
}

export interface SignupDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  phoneNumber?: string;
}

export interface SelectRoleDto {
  role: EmployeeRole;
}

export interface ReapplyDto {
  role?: EmployeeRole;
}

export interface ApproveUserDto {
  jobTitle?: string;
}

export interface RejectUserDto {
  reason?: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface AuthResponseDto {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
    jobRole?: EmployeeRole | null;
    accountStatus: AccountStatus;
    departmentId?: string | null;
    departmentCode?: DepartmentCode | null;
    avatarUrl?: string | null;
    phone?: string | null;
    jobTitle?: string | null;
    rejectionReason?: string | null;
  };
  accessToken: string;
  refreshToken: string;
}

export interface CreateRosterDto {
  name: string;
  email: string;
  expectedRole: EmployeeRole;
  notes?: string;
}

export interface UpdateRosterDto {
  name?: string;
  email?: string;
  expectedRole?: EmployeeRole;
  notes?: string;
}

export interface CreateWorkItemDto {
  type?: WorkItemType;
  title: string;
  description?: string;
  priority?: TaskPriority;
  status?: WorkItemStatus;
  dueDate?: string | Date;
  estimatedHours?: number;
  projectId?: string;
  departmentId?: string;
  assigneeId?: string;

  // Role-specific fields
  contactName?: string;
  phone?: string;
  callPurpose?: string;
  callNotes?: string;
  platform?: string;
  requestedBy?: string;
  metadata?: any;
}

export interface UpdateWorkItemDto {
  type?: WorkItemType;
  departmentId?: string;
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: WorkItemStatus;
  dueDate?: string | Date | null;
  estimatedHours?: number | null;
  projectId?: string | null;
  assigneeId?: string | null;
  order?: number;
  attachments?: any[];

  // Role-specific fields
  contactName?: string | null;
  phone?: string | null;
  callPurpose?: string | null;
  callNotes?: string | null;
  platform?: string | null;
  requestedBy?: string | null;
  metadata?: any;
}

// Aliases for backwards compatibility
export type CreateTaskDto = CreateWorkItemDto;
export type UpdateTaskDto = UpdateWorkItemDto;

export interface CreateWorkItemCommentDto {
  content: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Role;
  jobRole?: EmployeeRole;
  accountStatus?: AccountStatus;
  departmentId?: string;
  jobTitle?: string;
  phone?: string;
}

export interface UpdateUserDto {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: Role;
  jobRole?: EmployeeRole;
  accountStatus?: AccountStatus;
  departmentId?: string | null;
  jobTitle?: string;
  phone?: string;
  isActive?: boolean;
}

export interface CreateProjectDto {
  title: string;
  code: string;
  description?: string;
  status?: ProjectStatus;
  clientId: string;
  departmentId: string;
  startDate?: string | Date;
  dueDate?: string | Date;
  budget?: number;
}

export interface UpdateProjectDto {
  title?: string;
  code?: string;
  description?: string;
  status?: ProjectStatus;
  clientId?: string;
  departmentId?: string;
  startDate?: string | Date | null;
  dueDate?: string | Date | null;
  budget?: number | null;
  progress?: number;
}

export interface CreateClientDto {
  name: string;
  companyName?: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
}

export interface UpdateClientDto {
  name?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  isActive?: boolean;
}

export interface CreateDepartmentDto {
  name: string;
  code: DepartmentCode;
  description?: string;
  color?: string;
  icon?: string;
}

export interface UpdateDepartmentDto {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface PresignedUrlRequestDto {
  fileName: string;
  mimeType: string;
  fileSize: number;
  workItemId?: string;
}

export interface PresignedUrlResponseDto {
  uploadUrl: string;
  storageKey: string;
  publicUrl: string;
}
