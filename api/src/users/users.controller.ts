import { Body, Controller, Patch, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { PhoneNumberDto } from '../common/dto/phone-number.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Patch('me/phone')
  updatePhone(@Request() request: any, @Body() dto: PhoneNumberDto) {
    return this.users.updatePhone(request.user.id, dto.phone);
  }
}
