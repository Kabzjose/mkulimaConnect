import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ProductStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  list(query?: string, category?: string) {
    return this.prisma.product.findMany({
      where: { status: ProductStatus.ACTIVE, ...(category ? { category: { equals: category, mode: 'insensitive' as const } } : {}),
        ...(query ? { OR: [{ name: { contains: query, mode: 'insensitive' as const } }, { location: { contains: query, mode: 'insensitive' as const } }] } : {}) },
      include: { farmer: { select: { id: true, name: true, location: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(user: { id: string; role: UserRole }, dto: CreateProductDto) {
    if (user.role !== UserRole.FARMER) throw new ForbiddenException('Only farmers can list produce');
    return this.prisma.product.create({ data: { ...dto, farmerId: user.id, price: dto.price, quantity: dto.quantity } });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id }, include: { farmer: { select: { id: true, name: true, location: true } } } });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async mine(userId: string) {
    return this.prisma.product.findMany({ where: { farmerId: userId }, orderBy: { createdAt: 'desc' } });
  }
}
