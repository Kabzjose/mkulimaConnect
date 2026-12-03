import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { ProductStatus, UserRole } from '@prisma/client';

describe('OrdersService', () => {
  const tx: any = {
    product: { findUnique: jest.fn(), updateMany: jest.fn(), update: jest.fn() },
    order: { create: jest.fn() },
  };
  const prisma: any = { $transaction: jest.fn((callback) => callback(tx)) };
  let service: OrdersService;

  beforeEach(() => { jest.clearAllMocks(); service = new OrdersService(prisma); });

  it('rejects non-buyers', async () => {
    await expect(service.create({ id: 'f1', role: UserRole.FARMER }, { productId: 'p1', quantity: 1 }))
      .rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects requests that exceed available stock', async () => {
    tx.product.findUnique.mockResolvedValue({ id: 'p1', farmerId: 'f1', status: ProductStatus.ACTIVE, quantity: 2, price: 50 });
    await expect(service.create({ id: 'b1', role: UserRole.BUYER }, { productId: 'p1', quantity: 3 }))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(tx.order.create).not.toHaveBeenCalled();
  });

  it('creates an order and deducts inventory inside a transaction', async () => {
    tx.product.findUnique.mockResolvedValue({ id: 'p1', farmerId: 'f1', status: ProductStatus.ACTIVE, quantity: 5, price: 40 });
    tx.product.updateMany.mockResolvedValue({ count: 1 });
    tx.product.findUnique.mockResolvedValueOnce({ id: 'p1', farmerId: 'f1', status: ProductStatus.ACTIVE, quantity: 5, price: 40 })
      .mockResolvedValueOnce({ quantity: 3 });
    tx.order.create.mockResolvedValue({ id: 'o1' });
    const result = await service.create({ id: 'b1', role: UserRole.BUYER }, { productId: 'p1', quantity: 2 });
    expect(tx.product.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ quantity: { gte: 2 } }), data: { quantity: { decrement: 2 } } }));
    expect(tx.order.create).toHaveBeenCalled();
    expect(result.remainingStock).toBe(3);
  });

  it('rejects if the product disappears after the stock decrement', async () => {
    tx.product.findUnique.mockResolvedValueOnce({ id: 'p1', farmerId: 'f1', status: ProductStatus.ACTIVE, quantity: 5, price: 40 })
      .mockResolvedValueOnce(null);
    tx.product.updateMany.mockResolvedValue({ count: 1 });

    await expect(service.create({ id: 'b1', role: UserRole.BUYER }, { productId: 'p1', quantity: 2 }))
      .rejects.toBeInstanceOf(NotFoundException);
    expect(tx.order.create).not.toHaveBeenCalled();
  });
});
