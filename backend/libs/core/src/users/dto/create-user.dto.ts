import {
  IsEmail,
  IsOptional,
  IsString,
  IsArray,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty()
  @IsString()
  firstName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  middleName?: string;

  @ApiProperty()
  @IsString()
  lastName: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty()
  @IsString()
  phoneNumber: string;

  // 👇 Role assignment (optional; defaults to USER in service)
  @ApiPropertyOptional({
    type: [String],
    description: 'Array of Role IDs',
  })
  @IsOptional()
  @IsArray()
  roleIds?: string[];
}
export class CreateOtpUserDto {
  @ApiProperty()
  @IsString()
  firstName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  middleName?: string;

  @ApiProperty()
  @IsString()
  lastName: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  phoneNumber: string;
}

export class SetPasswordDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty()
  @IsString()
  otpCode: string;
}

export class ResendOtpDto {
  @ApiProperty()
  @IsEmail()
  email: string;
}
