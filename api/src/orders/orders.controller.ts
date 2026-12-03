import { Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { IsEnum } from 'class-validator';
import { OrderStatus } from '@prisma/client';

class UpdateOrderStatusDto { @IsEnum(OrderStatus) status: OrderStatus; }

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}
  @Post() create(@Request() req: any, @Body() dto: CreateOrderDto) { return this.orders.create(req.user, dto); }
  @Get() list(@Request() req: any) { return this.orders.listForUser(req.user); }
  @Patch(':id/status') updateStatus(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateOrderStatusDto) { return this.orders.updateStatus(req.user, id, dto.status); }
}
