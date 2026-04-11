import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class AboutFeatureSchema {
  @ApiPropertyOptional({ example: 'Truck' }) @IsOptional() @IsString() icon?: string;
  @ApiProperty({ example: 'Быстрая доставка' }) @IsString() title: string;
  @ApiProperty({ example: 'По Бишкеку за 1-2 дня' }) @IsString() text: string;
}

export class AboutStatSchema {
  @ApiProperty({ example: '1000+' }) @IsString() value: string;
  @ApiProperty({ example: 'товаров' }) @IsString() label: string;
}

export class AboutContentResponse {
  @ApiPropertyOptional({ example: 'Магазин товаров для дома.' }) description: string;
  @ApiPropertyOptional({ type: [AboutFeatureSchema] }) features: AboutFeatureSchema[];
  @ApiPropertyOptional({ type: [AboutStatSchema] }) stats: AboutStatSchema[];
}

export class AboutItemResponse {
  @ApiProperty({ type: AboutContentResponse }) data: AboutContentResponse;
}

export class UpdateAboutDto {
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ type: [AboutFeatureSchema] }) @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => AboutFeatureSchema) features?: AboutFeatureSchema[];
  @ApiPropertyOptional({ type: [AboutStatSchema] }) @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => AboutStatSchema) stats?: AboutStatSchema[];
}
