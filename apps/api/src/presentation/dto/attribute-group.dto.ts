import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, IsBoolean, IsNumber, IsEnum, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAttributeGroupDto {
  @ApiProperty({ example: 'Бренд' }) @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional({ enum: ['SELECT', 'BOOLEAN', 'TEXT', 'NUMBER'], default: 'SELECT' })
  @IsOptional() @IsEnum(['SELECT', 'BOOLEAN', 'TEXT', 'NUMBER']) type?: string;
  @ApiPropertyOptional({ type: [String], example: ['Samsung', 'LG'] }) @IsOptional() @IsArray() values?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() unit?: string;
  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean() filterable?: boolean;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsNumber() sortOrder?: number;
}

export class UpdateAttributeGroupDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional({ enum: ['SELECT', 'BOOLEAN', 'TEXT', 'NUMBER'] })
  @IsOptional() @IsEnum(['SELECT', 'BOOLEAN', 'TEXT', 'NUMBER']) type?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() values?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() unit?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() filterable?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsNumber() sortOrder?: number;
}

export class CategoryAttributeGroupItem {
  @ApiProperty() @IsString() attributeGroupId: string;
  @ApiProperty({ default: 0 }) @IsNumber() sortOrder: number;
}

export class SyncCategoryAttributeGroupsDto {
  @ApiProperty({ type: [CategoryAttributeGroupItem] })
  @IsArray() @ValidateNested({ each: true }) @Type(() => CategoryAttributeGroupItem)
  groups: CategoryAttributeGroupItem[];
}
