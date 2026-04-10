import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsOptional, IsArray, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductImageDto {
  @ApiProperty() @IsString() url: string;
  @ApiPropertyOptional() @IsOptional() @IsString() alt?: string;
  @ApiProperty() @IsNumber() sortOrder: number;
  @ApiProperty() @IsBoolean() isPrimary: boolean;
}

export class CreateProductAttributeDto {
  @ApiPropertyOptional() @IsOptional() @IsString() attributeGroupId?: string;
  @ApiProperty() @IsString() name: string;
  @ApiProperty() @IsString() value: string;
  @ApiProperty({ default: 0 }) @IsNumber() sortOrder: number;
}

export class CreateProductVariantDto {
  @ApiProperty() @IsString() name: string;
  @ApiProperty() @IsNumber() @Min(0) price: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() oldPrice?: number;
  @ApiProperty({ default: true }) @IsBoolean() inStock: boolean;
  @ApiProperty({ default: false }) @IsBoolean() isDefault: boolean;
  @ApiProperty({ default: 0 }) @IsNumber() sortOrder: number;
}

export class SeoMetaDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class CreateProductDto {
  @ApiProperty({ example: 'Набор кастрюль' }) @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiProperty() @IsString() categoryId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ example: 2990 }) @IsNumber() @Min(0) price: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() oldPrice?: number;
  @ApiProperty({ default: true }) @IsBoolean() inStock: boolean;
  @ApiProperty({ default: true }) @IsBoolean() isActive: boolean;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsNumber() sortOrder?: number;
  @ApiPropertyOptional({ enum: ['NEW', 'HIT', 'SALE'], isArray: true }) @IsOptional() @IsArray() labels?: string[];
  @ApiPropertyOptional({ type: SeoMetaDto }) @IsOptional() @ValidateNested() @Type(() => SeoMetaDto) meta?: SeoMetaDto;
  @ApiPropertyOptional({ type: [CreateProductImageDto] }) @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => CreateProductImageDto) images?: CreateProductImageDto[];
  @ApiPropertyOptional({ type: [CreateProductAttributeDto] }) @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => CreateProductAttributeDto) attributes?: CreateProductAttributeDto[];
  @ApiPropertyOptional({ type: [CreateProductVariantDto] }) @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => CreateProductVariantDto) variants?: CreateProductVariantDto[];
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() relatedProductIds?: string[];
}

export class UpdateProductDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() categoryId?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() price?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() oldPrice?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() inStock?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsArray() labels?: string[];
  @ApiPropertyOptional({ type: SeoMetaDto }) @IsOptional() @ValidateNested() @Type(() => SeoMetaDto) meta?: SeoMetaDto;
  @ApiPropertyOptional({ type: [CreateProductImageDto] }) @IsOptional() @IsArray() images?: CreateProductImageDto[];
  @ApiPropertyOptional({ type: [CreateProductAttributeDto] }) @IsOptional() @IsArray() attributes?: CreateProductAttributeDto[];
  @ApiPropertyOptional({ type: [CreateProductVariantDto] }) @IsOptional() @IsArray() variants?: CreateProductVariantDto[];
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() relatedProductIds?: string[];
}
