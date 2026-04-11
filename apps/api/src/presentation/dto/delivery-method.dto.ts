import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateDeliveryMethodDto {
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ default: 0 }) @IsNumber() @Min(0) price: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() freeFrom?: number;
  @ApiProperty({ default: false }) @IsBoolean() requiresAddress: boolean;
  @ApiProperty({ default: 0 }) @IsNumber() sortOrder: number;
  @ApiProperty({ default: true }) @IsBoolean() isActive: boolean;
}

export class UpdateDeliveryMethodDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() price?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() freeFrom?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() requiresAddress?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsNumber() sortOrder?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
