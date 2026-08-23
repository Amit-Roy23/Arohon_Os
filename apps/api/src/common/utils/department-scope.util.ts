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

  // 1. Super Admin / Boss has global visibility across all 5 departments
  if (user.role === Role.SUPER_ADMIN) {
    return baseWhereClause;
  }

  // 2. Department Manager is strictly constrained to their own department
  if (user.role === Role.MANAGER) {
    if (!user.departmentId) {
      throw new ForbiddenException('Manager account is not assigned to any department');
    }

    // If the manager tried to explicitly query another department, reject it at the query level
    if (
      baseWhereClause[departmentField] &&
      baseWhereClause[departmentField] !== user.departmentId
    ) {
      throw new ForbiddenException(
        'Access denied: You cannot access records belonging to another department'
      );
    }

    return {
      ...baseWhereClause,
      [departmentField]: user.departmentId,
    };
  }

  // 3. Employee is constrained to their department unless public/client
  if (user.role === Role.EMPLOYEE && user.departmentId) {
    return {
      ...baseWhereClause,
      [departmentField]: user.departmentId,
    };
  }

  return baseWhereClause;
}
