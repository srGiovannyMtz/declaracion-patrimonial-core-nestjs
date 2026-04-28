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
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response, Request } from 'express';
import { MediaService } from './media.service';
import { CreateMediaDto } from './dto/create-media.dto';
import { MediaResponseDto } from './dto/media-response.dto';
import { MEDIA_ASSOCIATED_MODELS } from './constants/media-associated-model.constants';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiProperty,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { OwnerOrAdminGuard } from 'src/auth/guard/owner-or-admin.guard';
import {
  OwnerPolicy,
  OwnerPolicyStrategy,
} from 'src/auth/decorators/owner-policy.decorator';

type AuthenticatedRequest = Request & {
  user?: {
    id?: string;
  };
};

class UploadSimpleDto {
  @ApiProperty({
    description: 'ID del usuario que sube el archivo',
    example: '507f1f77bcf86cd799439011',
    required: false,
  })
  usuarioId?: string;
}

@ApiTags('Media - Gestión de Archivos')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @ApiOperation({
    summary: 'Subir archivo con metadata completa',
    description:
      'Endpoint para subir archivos con información completa de asociación',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Datos del archivo y metadata',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Archivo a subir',
        },
        usuarioId: {
          type: 'string',
          example: '689ba14c66e4bdecb37e4efc',
          description:
            'ID del usuario (opcional, ignorado porque se usa el usuario autenticado)',
        },
        associatedId: {
          type: 'string',
          example: '68cc252d822ce468538c60a6',
          description: 'ID del recurso asociado',
        },
        associatedModel: {
          type: 'string',
          example: MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
          description: 'Tipo de recurso asociado',
        },
        description: {
          type: 'string',
          example: 'Descripción del archivo',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Archivo subido exitosamente',
    type: MediaResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Error en la validación del archivo o datos faltantes',
  })
  @ApiResponse({
    status: 413,
    description: 'Archivo demasiado grande (máximo 10MB)',
  })
  @ApiResponse({
    status: 415,
    description: 'Tipo de archivo no soportado',
  })
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({
            fileType: /.(pdf|doc|docx|jpg|jpeg|png|xlsx|xls|txt|ppt|pptx)$/,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() body: any,
    @Req() req: AuthenticatedRequest,
  ) {
    const authenticatedUserId = req.user?.id;

    if (!authenticatedUserId) {
      throw new BadRequestException(
        'No se pudo identificar al usuario autenticado',
      );
    }

    const createMediaDto: CreateMediaDto = {
      usuarioId: authenticatedUserId,
      associatedId: body.associatedId || undefined,
      associatedModel: body.associatedModel || undefined,
      description: body.description || undefined,
    };

    const media = await this.mediaService.uploadFile(file, createMediaDto);
    const baseUrl = `${req.protocol}://${req.get('host')}/api`;

    return {
      success: true,
      message: 'Archivo subido correctamente',
      data: new MediaResponseDto(media, baseUrl),
    };
  }

  @Post('upload-simple')
  @ApiOperation({
    summary: 'Subida rápida de archivo',
    description:
      'Endpoint simplificado para subir archivos usando el usuario autenticado',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description:
      'Archivo (usuarioId es opcional y se ignora porque se usa el token)',
    type: UploadSimpleDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Archivo subido exitosamente',
    type: MediaResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Usuario autenticado no identificado o archivo inválido',
  })
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadSimple(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: AuthenticatedRequest,
  ) {
    const authenticatedUserId = req.user?.id;

    if (!authenticatedUserId) {
      throw new BadRequestException(
        'No se pudo identificar al usuario autenticado',
      );
    }

    const createMediaDto: CreateMediaDto = {
      usuarioId: authenticatedUserId,
      associatedModel: MEDIA_ASSOCIATED_MODELS.USUARIO,
    };

    const media = await this.mediaService.uploadFile(file, createMediaDto);
    const baseUrl = `${req.protocol}://${req.get('host')}/api`;

    return {
      success: true,
      message: 'Archivo subido correctamente',
      data: new MediaResponseDto(media, baseUrl),
    };
  }

  @Get('file/:id')
  @ApiOperation({
    summary: 'Descargar archivo',
    description: 'Descarga el archivo con cabeceras para descarga',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del archivo en la base de datos',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiResponse({
    status: 200,
    description: 'Archivo descargado exitosamente',
    content: {
      'application/octet-stream': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Archivo no encontrado',
  })
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({ strategy: OwnerPolicyStrategy.MEDIA_ID_PARAM, param: 'id' })
  async getFile(
    @Param('id') id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { buffer, media } = await this.mediaService.getFile(id);

    res.set({
      'Content-Type': media.mimeType,
      'Content-Disposition': `attachment; filename="${media.originalName}"`,
      'Content-Length': media.size,
    });

    return new StreamableFile(buffer);
  }

  @Get('preview/:id')
  @ApiOperation({
    summary: 'Vista previa del archivo',
    description: 'Muestra el archivo en el navegador (preview)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del archivo en la base de datos',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiResponse({
    status: 200,
    description: 'Vista previa mostrada exitosamente',
    content: {
      'application/pdf': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
      'image/*': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Archivo no encontrado',
  })
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({ strategy: OwnerPolicyStrategy.MEDIA_ID_PARAM, param: 'id' })
  async previewFile(
    @Param('id') id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { buffer, media } = await this.mediaService.getFile(id);
    res.set({
      'Content-Type': media.mimeType,
      'Content-Disposition': `inline; filename="${media.originalName}"`,
      'Content-Length': media.size,
    });

    return new StreamableFile(buffer);
  }

  @Get('info/:id')
  @ApiOperation({
    summary: 'Obtener información del archivo',
    description: 'Retorna la metadata del archivo sin descargarlo',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del archivo en la base de datos',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiResponse({
    status: 200,
    description: 'Información del archivo obtenida exitosamente',
    type: MediaResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Archivo no encontrado',
  })
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({ strategy: OwnerPolicyStrategy.MEDIA_ID_PARAM, param: 'id' })
  async getMediaInfo(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const media = await this.mediaService.getMediaInfo(id);
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    return {
      success: true,
      data: new MediaResponseDto(media, baseUrl),
    };
  }

  @Get('user/:usuarioId')
  @ApiOperation({
    summary: 'Obtener archivos de un usuario',
    description: 'Lista todos los archivos subidos por un usuario específico',
  })
  @ApiParam({
    name: 'usuarioId',
    description: 'ID del usuario',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Número de página para paginación',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Límite de resultados por página',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de archivos obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/MediaResponseDto' },
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 10 },
            total: { type: 'number', example: 25 },
          },
        },
      },
    },
  })
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.USER_ID_PARAM,
    param: 'usuarioId',
  })
  async getUserMedia(
    @Param('usuarioId') usuarioId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Req() req: AuthenticatedRequest,
  ) {
    const mediaList = await this.mediaService.getUserMedia(usuarioId);
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    return {
      success: true,
      data: mediaList.map((media) => new MediaResponseDto(media, baseUrl)),
      pagination: {
        page: parseInt(page as any),
        limit: parseInt(limit as any),
        total: mediaList.length,
      },
    };
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Eliminar archivo',
    description:
      'Elimina un archivo tanto físicamente como de la base de datos',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del archivo a eliminar',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiResponse({
    status: 200,
    description: 'Archivo eliminado exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Archivo eliminado correctamente' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Archivo no encontrado',
  })
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({ strategy: OwnerPolicyStrategy.MEDIA_ID_PARAM, param: 'id' })
  async deleteMedia(@Param('id') id: string) {
    await this.mediaService.deleteMedia(id);
    return {
      success: true,
      message: 'Archivo eliminado correctamente',
    };
  }

  @Delete('associated/:associatedId/:associatedModel')
  @ApiOperation({
    summary: 'Eliminar archivo asociado por declaración y modelo',
    description:
      'Elimina archivo(s) activo(s) de ingresos por associatedId y associatedModel',
  })
  @ApiParam({
    name: 'associatedId',
    description: 'ID de la declaración asociada',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiParam({
    name: 'associatedModel',
    description: 'Modelo asociado (HOJA_PERCEPCION o HOJA_DECLARACION)',
    example: MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
  })
  @ApiResponse({
    status: 200,
    description: 'Archivo(s) asociado(s) eliminado(s) correctamente',
  })
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM,
    param: 'associatedId',
  })
  async deleteAssociatedMedia(
    @Param('associatedId') associatedId: string,
    @Param('associatedModel') associatedModel: string,
  ) {
    await this.mediaService.deleteIngresoMediaByDeclaracionAndModel(
      associatedId,
      associatedModel,
    );
    return {
      success: true,
      message: 'Archivo asociado eliminado correctamente',
    };
  }
}
