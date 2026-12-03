import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { ReviewsService } from './reviews.service';

class CreateReviewDto {
  @IsString() farmerId: string;
  @IsInt() @Min(1) @Max(5) rating: number;
  @IsOptional() @IsString() comment?: string;
}
@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private reviews: ReviewsService) {}
  @Get('farmer/:id') list(@Param('id') id: string) { return this.reviews.listForFarmer(id); }
  @Post() @UseGuards(JwtAuthGuard) @ApiBearerAuth() create(@Request() req: any, @Body() dto: CreateReviewDto) { return this.reviews.create(req.user.id, dto.farmerId, dto.rating, dto.comment); }
}
