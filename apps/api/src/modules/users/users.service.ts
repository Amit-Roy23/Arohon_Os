import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateUserDto, Role } from '@arohon/shared';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(role?: Role, departmentId?: string) {
    const where: any = { isActive: true };
    if (role) where.role = role;
    if (departmentId) where.departmentId = departmentId;

    return this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        departmentId: true,
        department: true,
        avatarUrl: true,
        phone: true,
        jobTitle: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: [{ role: 'asc' }, { firstName: 'asc' }],
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        departmentId: true,
        department: true,
        avatarUrl: true,
        phone: true,
        jobTitle: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async create(dto: CreateUserDto) {
    const email = dto.email.toLowerCase().trim();
    const phone = dto.phone ? dto.phone.trim() : null;

    // Security validation: Password cannot be same as email or phone
    const pwdLower = dto.password.trim().toLowerCase();
    const emailLower = email.toLowerCase();
    const phoneDigits = phone ? phone.replace(/\D/g, '') : '';
    const pwdDigits = dto.password.replace(/\D/g, '');

    if (pwdLower === emailLower) {
      throw new BadRequestException('Password cannot be the same as the email address');
    }
    if (phoneDigits && (pwdLower === phoneDigits || (phoneDigits.length >= 6 && pwdDigits.includes(phoneDigits)))) {
      throw new BadRequestException('Password cannot be the same as the phone number');
    }

    const existing = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    if (phone) {
      const existingPhone = await this.prisma.user.findFirst({
        where: { phone },
      });
      if (existingPhone) {
        throw new ConflictException('This phone number is already registered to another account');
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        role: dto.role,
        departmentId: dto.departmentId,
        jobTitle: dto.jobTitle,
        phone,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        departmentId: true,
        jobTitle: true,
        phone: true,
        createdAt: true,
      },
    });
  }

  async update(id: string, dto: any) {
    const data: any = {};
    if (dto.firstName !== undefined) data.firstName = dto.firstName.trim();
    if (dto.lastName !== undefined) data.lastName = dto.lastName.trim();
    if (dto.email !== undefined) {
      const email = dto.email.toLowerCase().trim();
      const existing = await this.prisma.user.findUnique({ where: { email } });
      if (existing && existing.id !== id) {
        throw new ConflictException('A user with this email already exists');
      }
      data.email = email;
    }
    if (dto.role !== undefined) data.role = dto.role;
    if (dto.departmentId !== undefined) data.departmentId = dto.departmentId;
    if (dto.jobTitle !== undefined) data.jobTitle = dto.jobTitle;
    if (dto.phone !== undefined) {
      const phone = dto.phone ? dto.phone.trim() : null;
      if (phone) {
        const existingPhone = await this.prisma.user.findFirst({
          where: { phone, id: { not: id } },
        });
        if (existingPhone) {
          throw new ConflictException('This phone number is already registered to another account');
        }
      }
      data.phone = phone;
    }
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    if (dto.password) {
      const targetEmail = dto.email ? dto.email.toLowerCase().trim() : (await this.findById(id)).email;
      const targetPhone = dto.phone !== undefined ? dto.phone : (await this.findById(id)).phone;

      const pwdLower = dto.password.trim().toLowerCase();
      const phoneDigits = targetPhone ? targetPhone.replace(/\D/g, '') : '';
      const pwdDigits = dto.password.replace(/\D/g, '');

      if (pwdLower === targetEmail.toLowerCase()) {
        throw new BadRequestException('Password cannot be the same as the email address');
      }
      if (phoneDigits && (pwdLower === phoneDigits || (phoneDigits.length >= 6 && pwdDigits.includes(phoneDigits)))) {
        throw new BadRequestException('Password cannot be the same as the phone number');
      }

      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        departmentId: true,
        department: true,
        jobTitle: true,
        phone: true,
        isActive: true,
        updatedAt: true,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }
}

