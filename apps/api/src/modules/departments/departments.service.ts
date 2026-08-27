import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { DepartmentCode, EmployeeRole, ROLE_DEPARTMENT_MAP } from '@arohon/shared';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.department.findMany({
      include: {
        users: {
          where: { isActive: true },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            role: true,
            jobRole: true,
            jobTitle: true,
            avatarUrl: true,
            accountStatus: true,
            createdAt: true,
            liveStatus: {
              select: {
                status: true,
                currentActivity: true,
                lastSeenAt: true,
              },
            },
          },
          orderBy: [{ role: 'asc' }, { firstName: 'asc' }],
        },
        _count: {
          select: {
            users: true,
            projects: true,
            workItems: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findByCode(code: DepartmentCode) {
    const dept = await this.prisma.department.findUnique({
      where: { code },
      include: {
        projects: {
          include: {
            client: { select: { name: true, companyName: true } },
            _count: { select: { workItems: true } },
          },
        },
      },
    });

    if (!dept) {
      throw new NotFoundException(`Department with code ${code} not found`);
    }

    const matchingRoles = Object.entries(ROLE_DEPARTMENT_MAP)
      .filter(([_, deptCode]) => deptCode === code)
      .map(([role]) => role as EmployeeRole);

    const users = await this.prisma.user.findMany({
      where: {
        isActive: true,
        OR: [
          { departmentId: dept.id },
          ...(matchingRoles.length > 0 ? [{ jobRole: { in: matchingRoles as any } }] : []),
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        jobRole: true,
        jobTitle: true,
        avatarUrl: true,
        accountStatus: true,
        createdAt: true,
        liveStatus: {
          select: {
            status: true,
            currentActivity: true,
            lastSeenAt: true,
          },
        },
      },
      orderBy: [{ role: 'asc' }, { firstName: 'asc' }],
    });

    return {
      ...dept,
      users,
      matchingRoles,
    };
  }

  async findById(id: string) {
    const dept = await this.prisma.department.findUnique({
      where: { id },
      include: {
        users: {
          where: { isActive: true },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            role: true,
            jobRole: true,
            jobTitle: true,
            avatarUrl: true,
            accountStatus: true,
            createdAt: true,
            liveStatus: {
              select: {
                status: true,
                currentActivity: true,
                lastSeenAt: true,
              },
            },
          },
          orderBy: [{ role: 'asc' }, { firstName: 'asc' }],
        },
        projects: true,
      },
    });

    if (!dept) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    return dept;
  }

  async create(dto: { name: string; code: DepartmentCode; description?: string; color?: string; icon?: string }) {
    return this.prisma.department.create({
      data: {
        name: dto.name,
        code: dto.code,
        description: dto.description,
        color: dto.color || '#3B82F6',
        icon: dto.icon || 'Layers',
      },
    });
  }

  async update(id: string, dto: { name?: string; description?: string; color?: string; icon?: string }) {
    return this.prisma.department.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    return this.prisma.department.delete({
      where: { id },
    });
  }

  async assignManager(departmentId: string, managerId: string) {
    const department = await this.findById(departmentId);
    return this.prisma.user.update({
      where: { id: managerId },
      data: {
        departmentId: department.id,
        role: 'MANAGER',
      },
    });
  }
}

