import { IsNumber, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @IsString() productId: string;
  @Type(() => Number) @IsNumber() @Min(0.01) quantity: number;
}
