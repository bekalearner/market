import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { ListAttributeGroupsHandler, GetAttributeGroupHandler, CreateAttributeGroupHandler, UpdateAttributeGroupHandler, DeleteAttributeGroupHandler } from '../../../application/catalog/handlers/attribute-group.handlers';
import { CreateAttributeGroupDto, UpdateAttributeGroupDto } from '../../dto/attribute-group.dto';
import { AttributeGroupListResponse, AttributeGroupItemResponse } from '../../dto/responses';
import { ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';

@ApiTags('Admin / AttributeGroups')
@ApiBearerAuth('JWT')
@Controller('admin/attribute-groups')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminAttributeGroupsController {
  constructor(
    private readonly listHandler: ListAttributeGroupsHandler,
    private readonly getHandler: GetAttributeGroupHandler,
    private readonly createHandler: CreateAttributeGroupHandler,
    private readonly updateHandler: UpdateAttributeGroupHandler,
    private readonly deleteHandler: DeleteAttributeGroupHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список групп атрибутов' })
  @ApiResponse({ status: 200, type: AttributeGroupListResponse })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async list(@Query('search') search?: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.listHandler.execute(
      search ? { search } : undefined,
      Number(page) || 1,
      Number(limit) || 20,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить группу атрибутов' })
  @ApiResponse({ status: 200, type: AttributeGroupItemResponse })
  @ApiResponse({ status: 404, type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    return this.getHandler.execute(id);
  }

  @Post()
  @ApiOperation({ summary: 'Создать группу атрибутов' })
  @ApiResponse({ status: 201, type: AttributeGroupItemResponse })
  async create(@Body() body: CreateAttributeGroupDto) {
    return this.createHandler.execute(body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить группу атрибутов' })
  @ApiResponse({ status: 200, type: AttributeGroupItemResponse })
  @ApiResponse({ status: 404, type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdateAttributeGroupDto) {
    return this.updateHandler.execute(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить группу атрибутов' })
  @ApiResponse({ status: 200, type: ApiSuccessResponse })
  @ApiResponse({ status: 404, type: ApiErrorResponse })
  async remove(@Param('id') id: string) {
    return this.deleteHandler.execute(id);
  }
}
