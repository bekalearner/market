import { Controller, Get, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FAQ_REPOSITORY } from '../../../domain/content/repositories/faq.repository';
import type { IFaqRepository } from '../../../domain/content/repositories/faq.repository';
import { FaqListResponse } from '../../dto/api-response.dto';

@ApiTags('FAQ')
@Controller('faq')
export class FaqController {
  constructor(@Inject(FAQ_REPOSITORY) private readonly repo: IFaqRepository) {}

  @Get()
  @ApiOperation({ summary: 'Список часто задаваемых вопросов' })
  @ApiResponse({ status: 200, description: 'Список FAQ', type: FaqListResponse })
  async list() { return this.repo.findAllActive(); }
}
