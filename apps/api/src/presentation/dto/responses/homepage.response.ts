import { ApiProperty } from '@nestjs/swagger';
import { ProductResponse } from './product.response';

export class HomepageProductsResponse {
  @ApiProperty({ type: [ProductResponse] }) hits: ProductResponse[];
  @ApiProperty({ type: [ProductResponse] }) recommended: ProductResponse[];
  @ApiProperty({ type: [ProductResponse] }) newest: ProductResponse[];
}

export class HomepageProductsItemResponse {
  @ApiProperty({ type: HomepageProductsResponse }) data: HomepageProductsResponse;
}
