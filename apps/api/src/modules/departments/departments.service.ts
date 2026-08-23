import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { DepartmentCode } from '@arohon/shared';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.department.findMany({
      include: {
        _count: {
          select: {
            users: true,
            projects: true,
            tasks: true,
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
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            role: true,
            jobTitle: true,
            avatarUrl: true,
          },
        },
        projects: {
          include: {
            client: { select: { name: true, companyName: true } },
            _count: { select: { tasks: true } },
          },
        },
      },
    });

    if (!dept) {
      throw new NotFoundException(`Department with code ${code} not found`);
    }

    return dept;
  }

  async findById(id: string) {
    const dept = await this.prisma.department.findUnique({
      where: { id },
      include: {
        users: true,
        projects: true,
      },
    });

    if (!dept) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    return dept;
  }
}
