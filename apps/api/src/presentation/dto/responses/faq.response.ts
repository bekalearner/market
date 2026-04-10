import { ApiProperty } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class FaqResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Сколько стоит доставка?' }) question: string;
  @ApiProperty({ example: 'Курьером по Бишкеку — 200 сом.' }) answer: string;
  @ApiProperty() sortOrder: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class FaqListResponse {
  @ApiProperty({ type: [FaqResponse] }) data: FaqResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class FaqItemResponse {
  @ApiProperty({ type: FaqResponse }) data: FaqResponse;
}
