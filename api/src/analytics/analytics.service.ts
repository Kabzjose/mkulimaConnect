import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}
  async dashboard(user: { id: string; role: UserRole }) {
    if (user.role === UserRole.FARMER) {
      const [products, orders, completed] = await Promise.all([
        this.prisma.product.count({ where: { farmerId: user.id } }),
        this.prisma.order.count({ where: { farmerId: user.id } }),
        this.prisma.order.aggregate({ where: { farmerId: user.id, status: 'COMPLETED' }, _sum: { totalPrice: true } }),
      ]);
      return { products, orders, completedSalesKes: completed._sum.totalPrice || 0 };
    }
    const [orders, spend] = await Promise.all([
      this.prisma.order.count({ where: { buyerId: user.id } }),
      this.prisma.order.aggregate({ where: { buyerId: user.id, status: { not: 'CANCELLED' } }, _sum: { totalPrice: true } }),
    ]);
    return { orders, totalSpendKes: spend._sum.totalPrice || 0 };
  }
}
