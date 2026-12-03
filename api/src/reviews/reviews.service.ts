import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}
  async create(buyerId: string, farmerId: string, rating: number, comment?: string) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new BadRequestException('Rating must be between 1 and 5');
    const completedOrder = await this.prisma.order.findFirst({ where: { buyerId, farmerId, status: 'COMPLETED' } });
    if (!completedOrder) throw new BadRequestException('Complete an order with this farmer before reviewing');
    return this.prisma.review.upsert({
      where: { buyerId_farmerId: { buyerId, farmerId } },
      update: { rating, comment },
      create: { buyerId, farmerId, rating, comment },
    });
  }
  listForFarmer(farmerId: string) {
    return this.prisma.review.findMany({ where: { farmerId }, include: { buyer: { select: { name: true } } }, orderBy: { createdAt: 'desc' } });
  }
}
