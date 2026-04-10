import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CategoryResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Для кухни' }) name: string;
  @ApiProperty({ example: 'dlya-kuhni' }) slug: string;
  @ApiPropertyOptional() parentId: string | null;
  @ApiPropertyOptional() description: string | null;
  @ApiPropertyOptional() icon: string | null;
  @ApiPropertyOptional() image: string | null;
  @ApiProperty() sortOrder: number;
  @ApiProperty() isActive: boolean;
  @ApiPropertyOptional() meta: { title?: string; description?: string };
  @ApiPropertyOptional() productsCount: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class CategoryTreeResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Для кухни' }) name: string;
  @ApiProperty({ example: 'dlya-kuhni' }) slug: string;
  @ApiPropertyOptional() parentId: string | null;
  @ApiPropertyOptional() icon: string | null;
  @ApiProperty() sortOrder: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [CategoryResponse] }) children: CategoryResponse[];
}

export class CategoryTreeListResponse {
  @ApiProperty({ type: [CategoryTreeResponse] }) data: CategoryTreeResponse[];
}

export class CategoryItemResponse {
  @ApiProperty({ type: CategoryResponse }) data: CategoryResponse;
}
