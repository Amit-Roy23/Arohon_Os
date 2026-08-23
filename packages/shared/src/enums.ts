export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN', // Owner/Boss - Global full visibility
  MANAGER = 'MANAGER',         // Department Lead - Scoped to their department
  EMPLOYEE = 'EMPLOYEE',       // Individual Contributor - Task execution & time logging
  CLIENT = 'CLIENT',           // Phase 2 - External portal view
}

export enum DepartmentCode {
  WEB_DEV = 'WEB_DEV',
  APP_DEV = 'APP_DEV',
  SOFTWARE_DEV = 'SOFTWARE_DEV',
  DIGITAL_MARKETING = 'DIGITAL_MARKETING',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  IN_REVIEW = 'IN_REVIEW',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  BLOCKED = 'BLOCKED',
  COMPLETED = 'COMPLETED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum AttachmentType {
  IMAGE = 'IMAGE',
  DOCUMENT = 'DOCUMENT',
  VIDEO = 'VIDEO',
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
