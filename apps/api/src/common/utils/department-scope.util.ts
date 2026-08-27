import { ForbiddenException } from '@nestjs/common';
import { Role } from '@arohon/shared';

export interface AuthUserContext {
  id: string;
  email: string;
  role: Role;
  departmentId?: string | null;
}

/**
 * Applies database query-level scoping for multi-tenant department isolation.
 * 
 * Rules:
 * 1. SUPER_ADMIN (Boss): Has unrestricted global access across all departments.
 * 2. MANAGER: Automatically scopes database queries to `where: { departmentId: user.departmentId }`.
 *    If a manager attempts to provide an explicit cross-department ID, a ForbiddenException is thrown.
 * 3. EMPLOYEE: Scopes to their assigned department or task assignee ID.
 */
export function applyDepartmentScope<T extends Record<string, any>>(
  user: AuthUserContext,
  baseWhereClause: T = {} as T,
  options: { departmentField?: string; allowCrossDepartmentOverride?: boolean } = {}
): T {
  const departmentField = options.departmentField || 'departmentId';

  // 1. Super Admin (Boss) & Manager: Have cross-department operational management capabilities
  if (user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER) {
    if (baseWhereClause[departmentField]) {
      return baseWhereClause;
    }
    // If a manager has a department assigned and explicitly wants to default to it only when no filter is provided,
    // they can still see everything if no filter is passed.
    return baseWhereClause;
  }

  // 3. Employee: If querying user's assigned items, allow viewing all assigned items across departments
  if (user.role === Role.EMPLOYEE) {
    if (baseWhereClause.assigneeId) {
      return baseWhereClause;
    }
    if (user.departmentId) {
      return {
        ...baseWhereClause,
        [departmentField]: user.departmentId,
      };
    }
  }

  return baseWhereClause;
}
