import { IsString, IsArray, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoleDto {
    @ApiProperty()
    @IsString()
    name: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional()
    @IsArray()
    @IsOptional()
    permissions?: string[];

    @ApiPropertyOptional()
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

export class UpdateRoleDto extends CreateRoleDto { }

export class AssignRoleDto {
    @ApiProperty()
    @IsString()
    userId: string;

    @ApiProperty()
    @IsArray()
    roleIds: string[];
}