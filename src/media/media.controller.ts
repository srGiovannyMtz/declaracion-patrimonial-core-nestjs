// src/media/media.controller.ts
import { 
  Controller, 
  Post, 
  Get, 
  Delete, 
  Param, 
  Body, 
  UseInterceptors, 
  UploadedFile,
  StreamableFile,
  Res,
  Query,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response, Request } from 'express';
import { MediaService } from './media.service';
import { CreateMediaDto } from './dto/create-media.dto';
import { MediaResponseDto } from './dto/media-response.dto';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ 
            fileType: /.(pdf|doc|docx|jpg|jpeg|png|xlsx|xls|txt|ppt|pptx)$/ 
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() createMediaDto: CreateMediaDto,
    @Req() req: Request,
  ) {
    if (!createMediaDto.usuarioId) {
      throw new Error('El usuarioId es requerido');
    }

    const media = await this.mediaService.uploadFile(file, createMediaDto);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    return {
      success: true,
      message: 'Archivo subido correctamente',
      data: new MediaResponseDto(media, baseUrl)
    };
  }

  @Post('upload-simple')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSimple(
    @UploadedFile() file: Express.Multer.File,
    @Body('usuarioId') usuarioId: string,
    @Req() req: Request,
  ) {
    if (!usuarioId) {
      throw new Error('El usuarioId es requerido');
    }

    const createMediaDto: CreateMediaDto = {
      usuarioId,
      associatedModel: 'Usuario',
    };

    const media = await this.mediaService.uploadFile(file, createMediaDto);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    return {
      success: true,
      message: 'Archivo subido correctamente',
      data: new MediaResponseDto(media, baseUrl)
    };
  }

  @Get('file/:id')
  async getFile(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const { buffer, media } = await this.mediaService.getFile(id);
    
    res.set({
      'Content-Type': media.mimeType,
      'Content-Disposition': `attachment; filename="${media.originalName}"`,
      'Content-Length': media.size,
    });

    return new StreamableFile(buffer);
  }

  @Get('preview/:id')
  async previewFile(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const { buffer, media } = await this.mediaService.getFile(id);
    
    res.set({
      'Content-Type': media.mimeType,
      'Content-Disposition': `inline; filename="${media.originalName}"`,
      'Content-Length': media.size,
    });

    return new StreamableFile(buffer);
  }

  @Get('info/:id')
  async getMediaInfo(@Param('id') id: string, @Req() req: Request) {
    const media = await this.mediaService.getMediaInfo(id);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    return {
      success: true,
      data: new MediaResponseDto(media, baseUrl)
    };
  }

  @Get('user/:usuarioId')
  async getUserMedia(@Param('usuarioId') usuarioId: string, @Req() req: Request) {
    const mediaList = await this.mediaService.getUserMedia(usuarioId);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    return {
      success: true,
      data: mediaList.map(media => new MediaResponseDto(media, baseUrl))
    };
  }

  @Delete(':id')
  async deleteMedia(@Param('id') id: string) {
    await this.mediaService.deleteMedia(id);
    return { 
      success: true,
      message: 'Archivo eliminado correctamente' 
    };
  }
}