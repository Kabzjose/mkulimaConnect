import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { normalizePhoneNumber } from '../common/phone';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const role = dto.role === 'FARMER' ? UserRole.FARMER : UserRole.BUYER;
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email is already registered');
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, passwordHash, role, phone: normalizePhoneNumber(dto.phone), location: dto.location },
      select: { id: true, name: true, email: true, role: true, location: true, phone: true },
    });
    return this.issueToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, location: user.location, phone: user.phone };
    return this.issueToken(safeUser);
  }

  private issueToken(user: { id: string; name: string; email: string; role: UserRole; location: string | null; phone?: string | null }) {
    return { accessToken: this.jwt.sign({ sub: user.id, email: user.email, role: user.role }), user };
  }
}
