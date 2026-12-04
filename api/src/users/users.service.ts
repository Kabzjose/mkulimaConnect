import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { normalizePhoneNumber } from '../common/phone';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async updatePhone(userId: string, phone: string) {
    const existing = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!existing) throw new NotFoundException('User account not found');
    return this.prisma.user.update({
      where: { id: userId },
      data: { phone: normalizePhoneNumber(phone) },
      select: { phone: true },
    });
  }
}
