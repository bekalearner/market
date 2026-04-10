import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class AttributeGroupResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Бренд' }) name: string;
  @ApiProperty({ example: 'brand' }) slug: string;
  @ApiProperty({ enum: ['SELECT', 'BOOLEAN', 'TEXT', 'NUMBER'] }) type: string;
  @ApiProperty({ type: [String], example: ['Samsung', 'LG'] }) values: string[];
  @ApiPropertyOptional() unit: string | null;
  @ApiProperty() filterable: boolean;
  @ApiProperty() sortOrder: number;
  @ApiPropertyOptional() categoriesCount: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class AttributeGroupListResponse {
  @ApiProperty({ type: [AttributeGroupResponse] }) data: AttributeGroupResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class AttributeGroupItemResponse {
  @ApiProperty({ type: AttributeGroupResponse }) data: AttributeGroupResponse;
}

export class FilterValueResponse {
  @ApiProperty() value: string;
  @ApiProperty() count: number;
}

export class FilterGroupResponse {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty() slug: string;
  @ApiProperty({ enum: ['SELECT', 'BOOLEAN', 'TEXT', 'NUMBER'] }) type: string;
  @ApiPropertyOptional() unit: string | null;
  @ApiProperty({ type: [FilterValueResponse] }) values: FilterValueResponse[];
}

export class FilterListResponse {
  @ApiProperty({ type: [FilterGroupResponse] }) data: FilterGroupResponse[];
}
