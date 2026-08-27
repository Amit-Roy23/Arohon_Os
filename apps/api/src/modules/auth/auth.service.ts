import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import {
  LoginDto,
  SignupDto,
  SelectRoleDto,
  ReapplyDto,
  RefreshTokenDto,
  AuthResponseDto,
  Role,
  AccountStatus,
  EmployeeRole,
  ROLE_DEPARTMENT_MAP,
  ROLE_LABELS,
} from '@arohon/shared';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { department: true },
    });

    if (!user || !user.isActive) {
      return null;
    }

    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (!isMatch) {
      return null;
    }

    const { passwordHash, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.generateTokens(user);

    // Save refresh token hash in DB (30 days validity)
    const tokenHash = crypto.createHash('sha256').update(tokens.refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    await this.prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        jobRole: user.jobRole,
        accountStatus: user.accountStatus,
        departmentId: user.departmentId,
        departmentCode: user.department?.code,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        jobTitle: user.jobTitle,
        rejectionReason: user.rejectionReason,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async signup(signupDto: SignupDto): Promise<AuthResponseDto> {
    const email = signupDto.email.toLowerCase().trim();
    const rawPhone = signupDto.phone || signupDto.phoneNumber;
    const phone = rawPhone ? rawPhone.trim() : null;

    // Security validation: Password cannot be same as email or phone number
    const pwdLower = signupDto.password.trim().toLowerCase();
    const emailLower = email.toLowerCase();
    const phoneDigits = phone ? phone.replace(/\D/g, '') : '';
    const pwdDigits = signupDto.password.replace(/\D/g, '');

    if (pwdLower === emailLower) {
      throw new BadRequestException('Password cannot be the same as your email address');
    }
    if (phoneDigits && (pwdLower === phoneDigits || (phoneDigits.length >= 6 && pwdDigits.includes(phoneDigits)))) {
      throw new BadRequestException('Password cannot be the same as your phone number');
    }

    const existing = await this.prisma.user.findUnique({
      where: { email },
    });

    // Check phone number uniqueness if phone is provided
    if (phone) {
      const existingPhoneUser = await this.prisma.user.findFirst({
        where: {
          phone,
          accountStatus: { not: AccountStatus.REJECTED },
          ...(existing ? { id: { not: existing.id } } : {}),
        },
      });
      if (existingPhoneUser) {
        throw new ConflictException('This phone number is already registered to another account');
      }
    }

    const passwordHash = await bcrypt.hash(signupDto.password, 10);

    let user: any;

    if (existing) {
      // If the account was rejected, route into the reapply flow cleanly
      if (existing.accountStatus === AccountStatus.REJECTED) {
        user = await this.prisma.user.update({
          where: { id: existing.id },
          data: {
            firstName: signupDto.firstName.trim(),
            lastName: signupDto.lastName.trim(),
            phone: phone || existing.phone,
            passwordHash,
            accountStatus: AccountStatus.PENDING_ROLE_SELECTION,
            jobRole: null,
            departmentId: null,
            jobTitle: null,
            rejectionReason: null,
            approvedById: null,
            approvedAt: null,
          },
          include: { department: true },
        });
      } else {
        // Existing email with active, pending_approval, or pending_role_selection status
        throw new ConflictException('An account with this email already exists. Please log in.');
      }
    } else {
      user = await this.prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName: signupDto.firstName.trim(),
          lastName: signupDto.lastName.trim(),
          phone,
          role: Role.EMPLOYEE,
          accountStatus: AccountStatus.PENDING_ROLE_SELECTION,
          rejectionReason: null,
        },
        include: { department: true },
      });
    }

    const tokens = await this.generateTokens(user);

    const tokenHash = crypto.createHash('sha256').update(tokens.refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    await this.prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        jobRole: user.jobRole,
        accountStatus: user.accountStatus,
        departmentId: user.departmentId,
        departmentCode: user.department?.code,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        jobTitle: user.jobTitle,
        rejectionReason: user.rejectionReason,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async selectRole(userId: string, dto: SelectRoleDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const targetDeptCode = ROLE_DEPARTMENT_MAP[dto.role];
    if (!targetDeptCode) {
      throw new BadRequestException(`Invalid role selection: ${dto.role}`);
    }

    const department = await this.prisma.department.findUnique({
      where: { code: targetDeptCode as any },
    });

    if (!department) {
      throw new NotFoundException(`Department for role ${dto.role} not found`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        jobRole: dto.role as any,
        departmentId: department.id,
        jobTitle: ROLE_LABELS[dto.role] || dto.role,
        accountStatus: AccountStatus.PENDING_APPROVAL,
        rejectionReason: null, // Clear any previous rejection reason
      },
      include: { department: true },
    });

    // Automatically add/upsert employee details into Employee Roster
    const fullName = `${user.firstName} ${user.lastName}`.trim();
    await this.prisma.employeeRoster.upsert({
      where: { email: user.email.toLowerCase() },
      create: {
        name: fullName,
        email: user.email.toLowerCase(),
        expectedRole: dto.role as any,
        departmentCode: targetDeptCode as any,
        isClaimed: false,
        claimedUserId: user.id,
        notes: `Self-registered signup for ${ROLE_LABELS[dto.role] || dto.role}`,
      },
      update: {
        name: fullName,
        expectedRole: dto.role as any,
        departmentCode: targetDeptCode as any,
        claimedUserId: user.id,
      },
    });

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      role: updatedUser.role,
      jobRole: updatedUser.jobRole,
      accountStatus: updatedUser.accountStatus,
      departmentId: updatedUser.departmentId,
      departmentCode: updatedUser.department?.code,
      jobTitle: updatedUser.jobTitle,
      phone: updatedUser.phone,
      rejectionReason: updatedUser.rejectionReason,
    };
  }

  async reapply(userId: string, dto?: ReapplyDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto?.role) {
      return this.selectRole(userId, { role: dto.role });
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        accountStatus: AccountStatus.PENDING_ROLE_SELECTION,
        jobRole: null,
        departmentId: null,
        jobTitle: null,
        rejectionReason: null, // Clear previous rejection reason
      },
      include: { department: true },
    });

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      role: updatedUser.role,
      jobRole: updatedUser.jobRole,
      accountStatus: updatedUser.accountStatus,
      departmentId: updatedUser.departmentId,
      departmentCode: updatedUser.department?.code,
      phone: updatedUser.phone,
      rejectionReason: updatedUser.rejectionReason,
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { department: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      jobRole: user.jobRole,
      accountStatus: user.accountStatus,
      departmentId: user.departmentId,
      departmentCode: user.department?.code,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      jobTitle: user.jobTitle,
      rejectionReason: user.rejectionReason,
    };
  }

  async refreshToken(dto: RefreshTokenDto): Promise<{ accessToken: string }> {
    const tokenHash = crypto.createHash('sha256').update(dto.refreshToken).digest('hex');

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { include: { department: true } } },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokens = await this.generateTokens(storedToken.user);

    return { accessToken: tokens.accessToken };
  }

  async revokeRefreshToken(token: string): Promise<void> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    await this.prisma.refreshToken.deleteMany({
      where: { tokenHash },
    });
  }

  private async generateTokens(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jobRole: user.jobRole,
      accountStatus: user.accountStatus,
      departmentId: user.departmentId,
      departmentCode: user.department?.code,
    };

    const secret = this.configService.get<string>(
      'JWT_SECRET',
      'c77bf42e991ece76fe81f7a56535fcc24f4eacebd9e755bbb62735a119714f8e',
    );
    const expiresIn = this.configService.get<string>('JWT_EXPIRATION', '7d');

    const accessToken = this.jwtService.sign(payload, {
      secret,
      expiresIn,
    });

    const refreshToken = crypto.randomBytes(40).toString('hex');

    return { accessToken, refreshToken };
  }
}
