import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class PasswordChangeRequestDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  email!: string;
}
