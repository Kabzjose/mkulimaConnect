import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MarketPricesService } from './market-prices.service';

@ApiTags('Market Prices')
@Controller('market-prices')
export class MarketPricesController {
  constructor(private prices: MarketPricesService) {}
  @Get() list(@Query('crop') crop?: string, @Query('county') county?: string) { return this.prices.list(crop, county); }
}
