import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class BannerResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Скидки до 40%' }) title: string;
  @ApiPropertyOptional() subtitle: string | null;
  @ApiProperty() imageUrl: string;
  @ApiPropertyOptional() imageMobile: string | null;
  @ApiPropertyOptional() linkUrl: string | null;
  @ApiProperty({ enum: ['HERO', 'PROMO'], example: 'HERO' }) type: string;
  @ApiProperty() sortOrder: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class BannerListResponse {
  @ApiProperty({ type: [BannerResponse] }) data: BannerResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class BannerItemResponse {
  @ApiProperty({ type: BannerResponse }) data: BannerResponse;
}
