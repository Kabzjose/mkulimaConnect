import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { PhoneNumberDto } from '../../common/dto/phone-number.dto';

export class RegisterDto extends PhoneNumberDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @MinLength(8) password: string;
  @IsString() role: 'FARMER' | 'BUYER';
  @IsOptional() @IsString() location?: string;
}
