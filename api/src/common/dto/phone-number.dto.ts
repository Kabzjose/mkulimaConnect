import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class PhoneNumberDto {
  @Transform(({ value }) => typeof value === 'string' ? value.replace(/[\s().-]/g, '') : value)
  @IsString()
  @IsNotEmpty()
  @Matches(/^(?:\+?[1-9]\d{7,14}|0\d{8,10})$/, {
    message: 'Enter a valid phone number, including the country code for international numbers',
  })
  phone: string;
}
