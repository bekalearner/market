import { Controller, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { GetCategoryAttributeGroupsHandler, SyncCategoryAttributeGroupsHandler } from '../../../application/catalog/handlers/attribute-group.handlers';
import { SyncCategoryAttributeGroupsDto } from '../../dto/attribute-group.dto';

@ApiTags('Admin / Category AttributeGroups')
@ApiBearerAuth('JWT')
@Controller('admin/categories/:categoryId/attribute-groups')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminCategoryAttributeGroupsController {
  constructor(
    private readonly getCategoryGroups: GetCategoryAttributeGroupsHandler,
    private readonly syncCategoryGroups: SyncCategoryAttributeGroupsHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Получить привязанные группы атрибутов категории' })
  async getLinked(@Param('categoryId') categoryId: string) {
    return this.getCategoryGroups.execute(categoryId);
  }

  @Put()
  @ApiOperation({ summary: 'Синхронизировать группы атрибутов категории' })
  async sync(@Param('categoryId') categoryId: string, @Body() body: SyncCategoryAttributeGroupsDto) {
    return this.syncCategoryGroups.execute(categoryId, body.groups);
  }
}
