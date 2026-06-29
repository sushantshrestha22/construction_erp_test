import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, Length } from 'class-validator';

export class SendOtpDto {
  @ApiProperty({
    example: 'example@gmail.com',
    description: 'Email address to send OTP to',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class VerifyOtpDto {
  @ApiProperty({
    example: 'example@gmail.com',
    description: 'Email address of the user verifying OTP',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '123456', description: '6-digit OTP code to verify' })
  @IsNotEmpty()
  @Length(6, 6)
  code: string;
}
