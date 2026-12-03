import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, ProductStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(buyer: { id: string; role: UserRole }, dto: CreateOrderDto) {
    if (buyer.role !== UserRole.BUYER) throw new ForbiddenException('Only buyers can place orders');
    if (!Number.isFinite(dto.quantity) || dto.quantity <= 0) throw new BadRequestException('Quantity must be greater than zero');

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: dto.productId } });
      if (!product || product.status !== ProductStatus.ACTIVE) throw new NotFoundException('Product is unavailable');
      if (product.farmerId === buyer.id) throw new BadRequestException('You cannot order your own listing');
      if (Number(product.quantity) < dto.quantity) throw new BadRequestException('Insufficient stock');

      // Conditional atomic decrement prevents two concurrent buyers from overselling
      // the same stock quantity.
      const decrement = await tx.product.updateMany({
        where: { id: product.id, status: ProductStatus.ACTIVE, quantity: { gte: dto.quantity } },
        data: { quantity: { decrement: dto.quantity } },
      });
      if (decrement.count !== 1) throw new BadRequestException('Insufficient stock');

      const updatedProduct = await tx.product.findUnique({ where: { id: product.id } });
      if (!updatedProduct) throw new NotFoundException('Product is unavailable');
      if (Number(updatedProduct.quantity) === 0) {
        await tx.product.update({ where: { id: product.id }, data: { status: ProductStatus.SOLD_OUT } });
      }
      const order = await tx.order.create({
        data: {
          buyerId: buyer.id, farmerId: product.farmerId, productId: product.id,
          quantity: dto.quantity, unitPrice: product.price,
          totalPrice: Number(product.price) * dto.quantity,
        },
        include: { product: true, farmer: { select: { id: true, name: true } } },
      });
      return { order, remainingStock: updatedProduct.quantity };
    });
  }

  listForUser(user: { id: string; role: UserRole }) {
    if (user.role === UserRole.FARMER) return this.prisma.order.findMany({ where: { farmerId: user.id }, include: { product: true, buyer: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } });
    return this.prisma.order.findMany({ where: { buyerId: user.id }, include: { product: true, farmer: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } });
  }

  async updateStatus(user: { id: string; role: UserRole }, orderId: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    if (user.role !== UserRole.ADMIN && order.farmerId !== user.id) throw new ForbiddenException('You cannot update this order');
    const allowed: Record<OrderStatus, OrderStatus[]> = {
      PENDING: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      CONFIRMED: [OrderStatus.READY, OrderStatus.CANCELLED],
      READY: [OrderStatus.COMPLETED],
      COMPLETED: [],
      CANCELLED: [],
    };
    if (!allowed[order.status].includes(status)) throw new BadRequestException(`Cannot change order from ${order.status} to ${status}`);
    return this.prisma.order.update({ where: { id: orderId }, data: { status } });
  }
}
