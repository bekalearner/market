import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty() @IsString() username: string;
  @ApiProperty({ minLength: 6 }) @IsString() @MinLength(6) password: string;
  @ApiProperty() @IsString() displayName: string;
  @ApiProperty({ enum: ['SUPERADMIN', 'ADMIN', 'EDITOR', 'SELLER'] }) @IsString() role: string;
  @ApiProperty({ default: true }) @IsBoolean() isActive: boolean;
}

export class UpdateUserDto {
  @ApiPropertyOptional() @IsOptional() @IsString() username?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() displayName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() role?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

export class ResetPasswordDto {
  @ApiProperty({ minLength: 6 }) @IsString() @MinLength(6) newPassword: string;
}
