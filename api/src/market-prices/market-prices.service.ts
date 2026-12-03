import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MarketPricesService {
  constructor(private prisma: PrismaService) {}
  list(crop?: string, county?: string) {
    return this.prisma.marketPrice.findMany({
      where: { ...(crop ? { crop: { contains: crop, mode: 'insensitive' } } : {}), ...(county ? { county: { contains: county, mode: 'insensitive' } } : {}) },
      orderBy: { recordedAt: 'desc' },
      take: 100,
    });
  }
}
