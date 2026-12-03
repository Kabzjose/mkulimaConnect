import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @MinLength(8) password: string;
  @IsString() role: 'FARMER' | 'BUYER';
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() location?: string;
}
