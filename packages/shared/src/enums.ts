export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN', // Owner/Boss - Global full visibility
  MANAGER = 'MANAGER',         // Department Lead - Scoped to their department
  EMPLOYEE = 'EMPLOYEE',       // Individual Contributor - Task execution & time logging
  CLIENT = 'CLIENT',           // Phase 2 - External portal view
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  PENDING_ROLE_SELECTION = 'PENDING_ROLE_SELECTION',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  REJECTED = 'REJECTED',
}

export enum EmployeeRole {
  WEB_DEVELOPER = 'WEB_DEVELOPER',
  SOFTWARE_DEVELOPER = 'SOFTWARE_DEVELOPER',
  FULL_STACK = 'FULL_STACK',
  TELECALLER = 'TELECALLER',
  SOCIAL_MEDIA_HANDLER = 'SOCIAL_MEDIA_HANDLER',
  GRAPHICS_DESIGNER = 'GRAPHICS_DESIGNER',
}

export enum DepartmentCode {
  WEB_DEV = 'WEB_DEV',
  APP_DEV = 'APP_DEV',
  SOFTWARE_DEV = 'SOFTWARE_DEV',
  DIGITAL_MARKETING = 'DIGITAL_MARKETING',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  SALES_TELECALLING = 'SALES_TELECALLING',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  IN_REVIEW = 'IN_REVIEW',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum WorkItemType {
  TASK = 'TASK',                   // Web Developer, Software Developer, Full Stack
  CALL_TASK = 'CALL_TASK',         // Telecaller
  CONTENT_POST = 'CONTENT_POST',   // Social Media Handler
  DESIGN_REQUEST = 'DESIGN_REQUEST', // Graphics Designer
}

export enum WorkItemStatus {
  // Developer Task statuses
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  COMPLETED = 'COMPLETED',
  BLOCKED = 'BLOCKED',

  // Telecaller statuses
  NOT_CALLED = 'NOT_CALLED',
  CALLED = 'CALLED',
  FOLLOW_UP_NEEDED = 'FOLLOW_UP_NEEDED',
  CLOSED = 'CLOSED',

  // Social Media statuses
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  POSTED = 'POSTED',

  // Graphics Designer statuses
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
}

// Alias for backwards compatibility
export const TaskStatus = WorkItemStatus;
export type TaskStatus = WorkItemStatus;

export enum AttachmentType {
  IMAGE = 'IMAGE',
  DOCUMENT = 'DOCUMENT',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  CODE = 'CODE',
  OTHER = 'OTHER',
}

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  LATE = 'LATE',
  HALF_DAY = 'HALF_DAY',
  ABSENT = 'ABSENT',
  ON_LEAVE = 'ON_LEAVE',
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum LivePresenceStatus {
  ACTIVE = 'ACTIVE',
  IDLE = 'IDLE',
  IN_MEETING = 'IN_MEETING',
  ON_BREAK = 'ON_BREAK',
  OFFLINE = 'OFFLINE',
}

// Role ➔ Department mapping as mandated by business logic
export const ROLE_DEPARTMENT_MAP: Record<EmployeeRole, DepartmentCode> = {
  [EmployeeRole.WEB_DEVELOPER]: DepartmentCode.WEB_DEV,
  [EmployeeRole.FULL_STACK]: DepartmentCode.WEB_DEV,
  [EmployeeRole.SOFTWARE_DEVELOPER]: DepartmentCode.SOFTWARE_DEV,
  [EmployeeRole.TELECALLER]: DepartmentCode.SALES_TELECALLING,
  [EmployeeRole.SOCIAL_MEDIA_HANDLER]: DepartmentCode.SOCIAL_MEDIA,
  [EmployeeRole.GRAPHICS_DESIGNER]: DepartmentCode.DIGITAL_MARKETING,
};

// Role ➔ WorkItemType mapping
export const ROLE_WORK_ITEM_TYPE_MAP: Record<EmployeeRole, WorkItemType> = {
  [EmployeeRole.WEB_DEVELOPER]: WorkItemType.TASK,
  [EmployeeRole.FULL_STACK]: WorkItemType.TASK,
  [EmployeeRole.SOFTWARE_DEVELOPER]: WorkItemType.TASK,
  [EmployeeRole.TELECALLER]: WorkItemType.CALL_TASK,
  [EmployeeRole.SOCIAL_MEDIA_HANDLER]: WorkItemType.CONTENT_POST,
  [EmployeeRole.GRAPHICS_DESIGNER]: WorkItemType.DESIGN_REQUEST,
};

// Valid statuses allowed for each WorkItemType (used for strict service-level validation)
export const VALID_STATUSES_PER_TYPE: Record<WorkItemType, WorkItemStatus[]> = {
  [WorkItemType.TASK]: [
    WorkItemStatus.TODO,
    WorkItemStatus.IN_PROGRESS,
    WorkItemStatus.IN_REVIEW,
    WorkItemStatus.BLOCKED,
    WorkItemStatus.COMPLETED,
  ],
  [WorkItemType.CALL_TASK]: [
    WorkItemStatus.NOT_CALLED,
    WorkItemStatus.CALLED,
    WorkItemStatus.FOLLOW_UP_NEEDED,
    WorkItemStatus.CLOSED,
  ],
  [WorkItemType.CONTENT_POST]: [
    WorkItemStatus.DRAFT,
    WorkItemStatus.SCHEDULED,
    WorkItemStatus.POSTED,
  ],
  [WorkItemType.DESIGN_REQUEST]: [
    WorkItemStatus.REQUESTED,
    WorkItemStatus.IN_PROGRESS,
    WorkItemStatus.IN_REVIEW,
    WorkItemStatus.APPROVED,
  ],
};

export const ROLE_LABELS: Record<EmployeeRole, string> = {
  [EmployeeRole.WEB_DEVELOPER]: 'Web Developer',
  [EmployeeRole.SOFTWARE_DEVELOPER]: 'Software Developer',
  [EmployeeRole.FULL_STACK]: 'Full Stack Developer',
  [EmployeeRole.TELECALLER]: 'Telecaller',
  [EmployeeRole.SOCIAL_MEDIA_HANDLER]: 'Social Media Handler',
  [EmployeeRole.GRAPHICS_DESIGNER]: 'Graphics Designer',
};
