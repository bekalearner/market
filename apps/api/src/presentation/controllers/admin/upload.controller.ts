import { Controller, Post, Delete, Body, UseGuards, UseInterceptors, UploadedFile, UploadedFiles } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { UploadItemResponse, UploadMultipleResponse, ApiSuccessResponse, DeleteFileDto } from '../../dto/api-response.dto';

@ApiTags('Admin / Upload')
@ApiBearerAuth('JWT')
@Controller('admin/upload')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('EDITOR', 'SELLER')
export class UploadController {
  constructor(private readonly storageService: StorageService) {}

  @Post()
  @ApiOperation({ summary: 'Загрузить файл' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  @ApiResponse({ status: 201, description: 'Файл загружен', type: UploadItemResponse })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: process.env.UPLOAD_DIR || './uploads',
        filename: (_req, file, cb) => {
          const ext = file.originalname.split('.').pop();
          const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          cb(null, name);
        },
      }),
      limits: { fileSize: Number(process.env.MAX_FILE_SIZE) || 5242880 },
    }),
  )
  async uploadSingle(@UploadedFile() file: Express.Multer.File) {
    return { data: { url: `/uploads/${file.filename}` } };
  }

  @Post('multiple')
  @ApiOperation({ summary: 'Загрузить несколько файлов' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { files: { type: 'array', items: { type: 'string', format: 'binary' } } } } })
  @ApiResponse({ status: 201, description: 'Файлы загружены', type: UploadMultipleResponse })
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: process.env.UPLOAD_DIR || './uploads',
        filename: (_req, file, cb) => {
          const ext = file.originalname.split('.').pop();
          const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          cb(null, name);
        },
      }),
      limits: { fileSize: Number(process.env.MAX_FILE_SIZE) || 5242880 },
    }),
  )
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[]) {
    return { data: files.map((f) => ({ url: `/uploads/${f.filename}` })) };
  }

  @Delete()
  @ApiOperation({ summary: 'Удалить файл' })
  @ApiResponse({ status: 200, description: 'Файл удалён', type: ApiSuccessResponse })
  async deleteFile(@Body() body: DeleteFileDto) {
    this.storageService.deleteFile(body.url);
    return { success: true };
  }
}
