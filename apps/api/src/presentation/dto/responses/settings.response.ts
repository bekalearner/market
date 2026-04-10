import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SettingsResponse {
  @ApiProperty({ example: 'My Market' }) storeName: string;
  @ApiProperty({ example: 'Всё для вашего дома' }) tagline: string;
  @ApiProperty({ example: '+996 555 123 456' }) phone: string;
  @ApiPropertyOptional() whatsapp: string | null;
  @ApiPropertyOptional() telegram: string | null;
  @ApiPropertyOptional() email: string | null;
  @ApiPropertyOptional() address: string | null;
  @ApiPropertyOptional() workingHours: string | null;
  @ApiPropertyOptional() instagram: string | null;
  @ApiPropertyOptional() logoUrl: string | null;
  @ApiPropertyOptional() faviconUrl: string | null;
  @ApiPropertyOptional() mapLat: number | null;
  @ApiPropertyOptional() mapLng: number | null;
  @ApiPropertyOptional() primaryColor: string | null;
  @ApiPropertyOptional() aboutContent: Record<string, unknown> | null;
  @ApiPropertyOptional() seoTitle: string | null;
  @ApiPropertyOptional() seoDescription: string | null;
  @ApiProperty() updatedAt: Date;
}

export class SettingsItemResponse {
  @ApiProperty({ type: SettingsResponse }) data: SettingsResponse;
}
