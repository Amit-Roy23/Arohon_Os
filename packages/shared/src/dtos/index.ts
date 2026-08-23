import { Role, DepartmentCode, ProjectStatus, TaskStatus, TaskPriority } from '../enums';

export interface LoginDto {
  email: string;
  password: string;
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
    departmentId?: string | null;
    departmentCode?: DepartmentCode | null;
    avatarUrl?: string | null;
  };
  accessToken: string;
  refreshToken: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Role;
  departmentId?: string;
  jobTitle?: string;
  phone?: string;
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

export interface CreateTaskDto {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId: string;
  departmentId?: string;
  assigneeId?: string;
  dueDate?: string | Date;
  estimatedHours?: number;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | Date | null;
  estimatedHours?: number | null;
  order?: number;
}

export interface CreateClientDto {
  name: string;
  companyName?: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
}

export interface PresignedUrlRequestDto {
  fileName: string;
  mimeType: string;
  fileSize: number;
  taskId?: string;
}

export interface PresignedUrlResponseDto {
  uploadUrl: string;
  storageKey: string;
  publicUrl: string;
}
