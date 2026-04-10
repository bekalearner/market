import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class ProductCategorySchema {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiPropertyOptional() slug: string;
}

export class ProductImageSchema {
  @ApiProperty() id: string;
  @ApiProperty() url: string;
  @ApiPropertyOptional() alt: string | null;
  @ApiProperty() sortOrder: number;
  @ApiProperty() isPrimary: boolean;
}

export class ProductAttributeSchema {
  @ApiProperty() id: string;
  @ApiPropertyOptional() attributeGroupId: string | null;
  @ApiProperty() name: string;
  @ApiProperty() value: string;
  @ApiProperty() sortOrder: number;
}

export class ProductVariantSchema {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty() price: number;
  @ApiPropertyOptional() oldPrice: number | null;
  @ApiProperty() inStock: boolean;
  @ApiProperty() isDefault: boolean;
  @ApiProperty() sortOrder: number;
}

export class ProductResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Чайник электрический' }) name: string;
  @ApiProperty({ example: 'tchaynik' }) slug: string;
  @ApiPropertyOptional() description: string | null;
  @ApiProperty({ type: ProductCategorySchema }) category: ProductCategorySchema;
  @ApiProperty({ example: 2100 }) price: number;
  @ApiPropertyOptional({ example: 2800 }) oldPrice: number | null;
  @ApiProperty() inStock: boolean;
  @ApiProperty() isActive: boolean;
  @ApiProperty() sortOrder: number;
  @ApiProperty({ type: [String], example: ['HIT'] }) labels: string[];
  @ApiProperty({ type: [ProductImageSchema] }) images: ProductImageSchema[];
  @ApiProperty({ type: [ProductAttributeSchema] }) attributes: ProductAttributeSchema[];
  @ApiProperty({ type: [ProductVariantSchema] }) variants: ProductVariantSchema[];
  @ApiPropertyOptional() meta: { title?: string; description?: string };
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class ProductListResponse {
  @ApiProperty({ type: [ProductResponse] }) data: ProductResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class ProductItemResponse {
  @ApiProperty({ type: ProductResponse }) data: ProductResponse;
}
