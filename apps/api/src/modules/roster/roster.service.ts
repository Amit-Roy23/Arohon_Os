import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateRosterDto, UpdateRosterDto, ROLE_DEPARTMENT_MAP } from '@arohon/shared';

@Injectable()
export class RosterService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const rosterEntries = await this.prisma.employeeRoster.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const emails = rosterEntries.map((r) => r.email.toLowerCase());
    const users = await this.prisma.user.findMany({
      where: { email: { in: emails } },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        jobRole: true,
        accountStatus: true,
        createdAt: true,
      },
    });

    const userMap = new Map(users.map((u) => [u.email.toLowerCase(), u]));

    return rosterEntries.map((entry) => {
      const matchedUser = userMap.get(entry.email.toLowerCase()) || null;
      return {
        ...entry,
        isRegistered: !!matchedUser,
        matchedUser,
      };
    });
  }

  async findById(id: string) {
    const entry = await this.prisma.employeeRoster.findUnique({
      where: { id },
    });

    if (!entry) {
      throw new NotFoundException(`Roster entry with ID ${id} not found`);
    }

    return entry;
  }

  async create(dto: CreateRosterDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.employeeRoster.findUnique({
      where: { email },
    });

    if (existing) {
      throw new ConflictException(`A roster entry for email ${email} already exists`);
    }

    const departmentCode = ROLE_DEPARTMENT_MAP[dto.expectedRole];

    return this.prisma.employeeRoster.create({
      data: {
        name: dto.name.trim(),
        email,
        expectedRole: dto.expectedRole as any,
        departmentCode: departmentCode as any,
        notes: dto.notes?.trim() || null,
      },
    });
  }

  async update(id: string, dto: UpdateRosterDto) {
    await this.findById(id);

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.email !== undefined) {
      const email = dto.email.toLowerCase().trim();
      const duplicate = await this.prisma.employeeRoster.findFirst({
        where: { email, NOT: { id } },
      });
      if (duplicate) {
        throw new ConflictException(`Email ${email} is already in the roster`);
      }
      data.email = email;
    }
    if (dto.expectedRole !== undefined) {
      data.expectedRole = dto.expectedRole;
      data.departmentCode = ROLE_DEPARTMENT_MAP[dto.expectedRole];
    }
    if (dto.notes !== undefined) data.notes = dto.notes?.trim() || null;

    return this.prisma.employeeRoster.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.employeeRoster.delete({
      where: { id },
    });
  }
}
