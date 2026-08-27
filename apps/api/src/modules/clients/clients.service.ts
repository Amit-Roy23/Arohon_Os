import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateClientDto } from '@arohon/shared';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.client.findMany({
      where: { isActive: true },
      include: {
        projects: {
          select: {
            id: true,
            title: true,
            status: true,
            department: { select: { name: true, code: true } },
          },
        },
        _count: {
          select: { projects: true, contacts: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        projects: {
          include: {
            department: true,
            _count: { select: { workItems: true } },
          },
        },
        contacts: true,
        notes: {
          include: {
            author: { select: { firstName: true, lastName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }

    return client;
  }

  async create(dto: CreateClientDto) {
    return this.prisma.client.create({
      data: {
        name: dto.name,
        companyName: dto.companyName,
        email: dto.email.toLowerCase(),
        phone: dto.phone,
        website: dto.website,
        address: dto.address,
      },
    });
  }

  async update(id: string, dto: any) {
    return this.prisma.client.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    return this.prisma.client.update({
      where: { id },
      data: { isActive: false },
    });
  }
}

