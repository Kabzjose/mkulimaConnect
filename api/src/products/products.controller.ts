import { Body, Controller, Get, Param, Post, Query, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private products: ProductsService) {}
  @Get() list(@Query('q') q?: string, @Query('category') category?: string) { return this.products.list(q, category); }
  @Get('mine') @UseGuards(JwtAuthGuard) @ApiBearerAuth() mine(@Request() req: any) { return this.products.mine(req.user.id); }
  @Get(':id') findOne(@Param('id') id: string) { return this.products.findOne(id); }
  @Post() @UseGuards(JwtAuthGuard) @ApiBearerAuth() create(@Request() req: any, @Body() dto: CreateProductDto) { return this.products.create(req.user, dto); }
}
