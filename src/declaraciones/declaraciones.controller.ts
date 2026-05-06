import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Res,
  Req,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DeclaracionesService } from './declaraciones.service';
import { CreateDeclaracioneDto } from './dto/create-declaracione.dto';
import { UpdateDeclaracioneDto } from './dto/update-declaracione.dto';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Permissions } from 'src/auth/decorators/permissions.decorator';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { PermissionsGuard } from 'src/auth/guard/permissions.guard';
import { FilterDeclaracionesDto } from './dto/filtro-declaracion.dto';
import { ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { FinalizarDeclaracionDto } from './dto/finalizar-declaracion.dto';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';
import { DocumentosService } from 'src/documentos/documentos.service';
import { Request, Response } from 'express';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { DeclaracionDocumento } from './schemas/declaracion.schema';
import {
  OwnerPolicy,
  OwnerPolicyStrategy,
} from 'src/auth/decorators/owner-policy.decorator';
import { OwnerGuard } from 'src/auth/guard/owner.guard';
import { MediaService } from 'src/media/media.service';
import { DocumentosIngresosResponseDto } from './dto/documentos-ingresos-response.dto';
import { DeclarationPdfData } from './pdf/declaration-pdf.generator';
import { DarDeBajaDeclaracionDto } from './dto/dar-de-baja-declaracion.dto';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';
import { MailsService } from 'src/mails/mails.service';
import { OwnerOrAdminGuard } from 'src/auth/guard/owner-or-admin.guard';

@Controller('declaraciones')
export class DeclaracionesController {
  constructor(
    private readonly declaracionesService: DeclaracionesService,
    private readonly documentosService: DocumentosService,
    private readonly usuariosService: UsuariosService,
    private readonly mediaService: MediaService,
    private readonly mailsService: MailsService,
  ) {}

  @Get('/filtro')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @Roles('CONSULTOR')
  @Permissions('VIEW_DECLARACION')
  filtrarUsuariosByValor(
    @Query('filter') filtro: string,
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
  ) {
    return this.declaracionesService.filtrarDeclaracionesByValor(
      filtro,
      page,
      pageSize,
    );
  }

  @Post('/crear-declaracion')
  @UseGuards(JwtAuthGuard)
  create(@Body() createDeclaracioneDto: CreateDeclaracioneDto) {
    return this.declaracionesService.generarNuevaDeclaracion(
      createDeclaracioneDto,
    );
  }

  @Patch('/actualizar-declaracion')
  @UseGuards(JwtAuthGuard, OwnerGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_BODY,
    field: 'id_declaracion',
  })
  actualizarDeclaracion(@Body() updateDeclaracioneDto: UpdateDeclaracioneDto) {
    return this.declaracionesService.updateDeclaracion(updateDeclaracioneDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, OwnerGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM,
    param: 'id',
  })
  findById(@Param('id') id: string) {
    return this.declaracionesService.findById(id);
  }

  @Get(':id/documentos-ingresos')
  @UseGuards(JwtAuthGuard, OwnerGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM,
    param: 'id',
  })
  @ApiOperation({
    summary: 'Obtener documentos de ingresos vinculados a una declaración',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la declaración',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiResponse({
    status: 200,
    description: 'Documentos de ingresos obtenidos exitosamente',
    type: DocumentosIngresosResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para acceder a esta declaración',
  })
  @ApiResponse({
    status: 404,
    description: 'Declaración no encontrada',
  })
  async getDocumentosIngresosByDeclaracion(
    @Param('id') declaracionId: string,
    @Req() req: Request,
  ) {
    const media =
      await this.mediaService.getIngresoMediaByDeclaracionId(declaracionId);
    const baseUrl = `${req.protocol}://${req.get('host')}/api`;

    return new DocumentosIngresosResponseDto(media, baseUrl);
  }

  @Get(':declaracionId/descargar-hoja-percepcion')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM,
    param: 'declaracionId',
  })
  @ApiOperation({
    summary: 'Descargar la hoja de percepción asociada a la declaración',
  })
  @ApiParam({
    name: 'declaracionId',
    description: 'ID de la declaración',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiResponse({
    status: 200,
    description: 'Archivo descargado',
  })
  @ApiResponse({
    status: 404,
    description: 'Declaración sin hoja de percepción o archivo no encontrado',
  })
  async descargarHojaPercepcion(
    @Param('declaracionId') declaracionId: string,
    @Res() res: Response,
  ) {
    const ingresosMedia =
      await this.mediaService.getIngresoMediaByDeclaracionId(declaracionId);

    if (!ingresosMedia.hojaPercepcion) {
      throw new NotFoundException(
        'No hay hoja de percepción registrada para esta declaración',
      );
    }

    const mediaId = ingresosMedia.hojaPercepcion._id?.toString();
    if (!mediaId) {
      throw new NotFoundException('Archivo no encontrado');
    }

    const { buffer, media } = await this.mediaService.getFile(mediaId);

    res.set({
      'Content-Type': media.mimeType,
      'Content-Disposition': `attachment; filename="${media.originalName}"`,
      'Content-Length': String(media.size),
    });
    res.send(buffer);
  }

  @Get(':declaracionId/descargar-hoja-declaracion')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM,
    param: 'declaracionId',
  })
  @ApiOperation({
    summary:
      'Descargar la hoja de declaración fiscal asociada a la declaración',
  })
  @ApiParam({
    name: 'declaracionId',
    description: 'ID de la declaración',
    example: '64f1a2b3c7d8e9f0a1b2c3d4',
  })
  @ApiResponse({
    status: 200,
    description: 'Archivo descargado',
  })
  @ApiResponse({
    status: 404,
    description:
      'Declaración sin hoja de declaración fiscal o archivo no encontrado',
  })
  async descargarHojaDeclaracion(
    @Param('declaracionId') declaracionId: string,
    @Res() res: Response,
  ) {
    const ingresosMedia =
      await this.mediaService.getIngresoMediaByDeclaracionId(declaracionId);

    if (!ingresosMedia.hojaDeclaracion) {
      throw new NotFoundException(
        'No hay hoja de declaración fiscal registrada para esta declaración',
      );
    }

    const mediaId = ingresosMedia.hojaDeclaracion._id?.toString();
    if (!mediaId) {
      throw new NotFoundException('Archivo no encontrado');
    }

    const { buffer, media } = await this.mediaService.getFile(mediaId);

    res.set({
      'Content-Type': media.mimeType,
      'Content-Disposition': `attachment; filename="${media.originalName}"`,
      'Content-Length': String(media.size),
    });
    res.send(buffer);
  }

  @Get('usuario/:num_empleado/paginado')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.NUM_EMPLEADO_PARAM,
    param: 'num_empleado',
  })
  findAllByUsuarioPaginated(
    @Param('num_empleado') num_empleado: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('sortBy') sortBy: string = 'createdAt',
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    return this.declaracionesService.findAllByNumEmpleadoPaginated(
      num_empleado,
      page,
      limit,
      sortBy,
      sortOrder,
    );
  }

  @Get('resumen/usuario/:num_empleado')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.NUM_EMPLEADO_PARAM,
    param: 'num_empleado',
  })
  resumenUsuario(@Param('num_empleado') num_empleado: string) {
    return this.declaracionesService.getResumenDeclaraciones(num_empleado);
  }

  @Post('filtrar')
  async filtrar(@Body() filtros: FilterDeclaracionesDto) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      ...rest
    } = filtros;
    return this.declaracionesService.filtrarDeclaracionesAvanzado(
      rest,
      page,
      limit,
      sortBy,
      sortOrder,
    );
  }

  @Post('transparencia')
  async transparencia(@Body() filtros: any) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'finalizedAt',
      sortOrder = 'desc',
      ...rest
    } = filtros;
    return this.declaracionesService.filtrarDeclaracionesTransparencia(
      rest,
      page,
      limit,
      sortBy,
      sortOrder,
    );
  }

  @Patch('finalizar')
  @UseGuards(JwtAuthGuard, OwnerGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_BODY,
    field: 'declaracionId',
  })
  @ApiOperation({ summary: 'Finalizar o cambiar estatus de una declaración' })
  @ApiResponse({
    status: 200,
    description: 'Declaración finalizada exitosamente',
  })
  @ApiResponse({
    status: 400,
    description: 'Solicitud inválida o transición de estatus no permitida',
  })
  @ApiResponse({
    status: 404,
    description: 'Declaración no encontrada',
  })
  async finalizarDeclaracion(@Body() finalizarDto: FinalizarDeclaracionDto) {
    try {
      const resultado =
        await this.declaracionesService.finalizarDeclaracion(finalizarDto);

      return {
        success: true,
        message: 'Declaración actualizada exitosamente',
        data: resultado,
      };
    } catch (error) {
      throw error;
    }
  }

  @Patch('reabrir/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM,
    param: 'id',
  })
  @ApiOperation({ summary: 'Reabrir una declaración concluida' })
  async reabrirDeclaracion(
    @Param('id') declaracionId: string,
    @Body('usuarioId') usuarioId?: string,
  ) {
    try {
      const resultado = await this.declaracionesService.finalizarDeclaracion({
        declaracionId,
        nuevoEstatus: EstatusDeclaracionEnum.ABIERTA,
        usuarioId,
      });

      return {
        success: true,
        message: 'Declaración reabierta exitosamente',
        data: resultado,
      };
    } catch (error) {
      throw error;
    }
  }

  @Get(':declaracionId/descargar-acuse/:usuarioId')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_AND_USUARIO_PARAMS,
    declaracionIdParam: 'declaracionId',
    usuarioIdParam: 'usuarioId',
  })
  async descargarAcuse(
    @Param('declaracionId') declaracionId: string,
    @Param('usuarioId') usuarioId: string,
    @Res() res: Response,
  ) {
    const declaracion = (await this.declaracionesService.findById(
      declaracionId,
    )) as DeclaracionDocumento;
    const usuario = await this.usuariosService.findById(usuarioId);
    if (!declaracion || !usuario) {
      throw new NotFoundException('Declaración o usuario no encontrados');
    }
    const pdfBuffer =
      await this.documentosService.generateAcuseDeclaracionBuffer(
        declaracion,
        usuario.nombre,
        usuario.num_empleado,
      );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="acuse-declaracion-${declaracion._id}.pdf"`,
    });
    res.send(pdfBuffer);
  }

  @Post(':declaracionId/enviar-acuse-correo/:usuarioId')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_AND_USUARIO_PARAMS,
    declaracionIdParam: 'declaracionId',
    usuarioIdParam: 'usuarioId',
  })
  @ApiOperation({ summary: 'Enviar acuse de declaración por correo personal' })
  @ApiResponse({
    status: 200,
    description: 'Acuse enviado al correo personal correctamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Declaración o usuario no encontrados',
  })
  async enviarAcusePorCorreo(
    @Param('declaracionId') declaracionId: string,
    @Param('usuarioId') usuarioId: string,
  ) {
    const declaracion = (await this.declaracionesService.findById(
      declaracionId,
    )) as DeclaracionDocumento;
    const usuario = await this.usuariosService.findById(usuarioId);

    if (!declaracion || !usuario) {
      throw new NotFoundException('Declaración o usuario no encontrados');
    }

    const pdfBuffer =
      await this.documentosService.generateAcuseDeclaracionBuffer(
        declaracion,
        usuario.nombre,
        usuario.num_empleado,
      );

    const formatterMx = new Intl.DateTimeFormat('es-MX', {
      timeZone: 'America/Mexico_City',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const fechaFinalizacion = declaracion.finalizedAt
      ? formatterMx.format(
          new Date(declaracion.finalizedAt as unknown as string),
        )
      : formatterMx.format(new Date());

    await this.mailsService.sendAcuseDeclaracion({
      correoPersonal: usuario.correo,
      nombre: usuario.nombre,
      folio: declaracion._id.toString(),
      tipoDeclaracion: declaracion.metadata?.tipo || 'N/A',
      year: declaracion.year,
      numEmpleado: usuario.num_empleado,
      fechaFinalizacion,
      pdfBuffer,
    });

    return {
      success: true,
      message: 'Acuse enviado al correo personal correctamente',
    };
  }

  @Get(':id/validar')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM,
    param: 'id',
  })
  async validarDeclaracion(@Param('id') id: string) {
    return this.declaracionesService.validarDeclaracionCompleta(id);
  }

  @Get(':declaracionId/descargar-pdf')
  @ApiOperation({
    summary: 'Descargar PDF interno de la declaración patrimonial',
  })
  @ApiParam({ name: 'declaracionId', description: 'ID de la declaración' })
  @ApiResponse({ status: 200, description: 'PDF generado exitosamente' })
  @ApiResponse({
    status: 404,
    description: 'Declaración o usuario no encontrados',
  })
  async descargarPdfInterno(
    @Param('declaracionId') declaracionId: string,
    @Res() res: Response,
  ) {
    const declaracion = (await this.declaracionesService.findById(
      declaracionId,
    )) as DeclaracionDocumento;
    if (!declaracion) {
      throw new NotFoundException('Declaración no encontrada');
    }

    const usuarioId =
      typeof declaracion.usuario === 'string'
        ? declaracion.usuario
        : declaracion.usuario?.toString();

    if (!usuarioId) {
      throw new NotFoundException('Usuario no asociado a la declaración');
    }

    const usuario = await this.usuariosService.findById(usuarioId);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const declaracionObj =
      typeof declaracion.toObject === 'function'
        ? declaracion.toObject()
        : declaracion;

    const data: DeclarationPdfData = {
      declaracion: declaracionObj,
      usuario,
      declaracionId: declaracionObj._id?.toString() || declaracionId,
      year: declaracionObj.year,
      createdAt: declaracionObj.createdAt,
      finalizedAt: declaracionObj.finalizedAt || null,
      estatusDeclaracion: declaracionObj.estatusDeclaracion,
      metadata: declaracionObj.metadata,
    };

    const pdfBuffer = await this.documentosService.generateDeclaracionPdfBuffer(
      data,
      false,
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="declaracion-patrimonial-${declaracionId}.pdf"`,
    });
    res.send(pdfBuffer);
  }

  @Patch(':id/dar-de-baja')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Dar de baja (soft delete) una declaración concluida',
  })
  @ApiParam({ name: 'id', description: 'ID de la declaración' })
  @ApiResponse({
    status: 200,
    description: 'Declaración dada de baja exitosamente',
  })
  @ApiResponse({
    status: 400,
    description: 'La declaración no está en estatus CONCLUIDA',
  })
  @ApiResponse({
    status: 403,
    description: 'Solo el SUPER_ADMINISTRADOR puede realizar esta acción',
  })
  @ApiResponse({ status: 404, description: 'Declaración no encontrada' })
  async darDeBajaDeclaracion(
    @Param('id') id: string,
    @Body() dto: DarDeBajaDeclaracionDto,
    @Req() req: Request & { user?: { id: string } },
  ) {
    const adminId = (req as any).user?.id;
    if (!adminId) {
      throw new ForbiddenException(
        'No se pudo identificar al usuario autenticado',
      );
    }

    const resultado = await this.declaracionesService.darDeBajaDeclaracion(
      id,
      dto.motivo,
      adminId,
    );

    return {
      success: true,
      message: 'Declaración dada de baja exitosamente',
      data: resultado,
    };
  }

  @Get(':declaracionId/descargar-pdf-transparencia')
  @ApiOperation({
    summary: 'Descargar PDF de transparencia de la declaración patrimonial',
  })
  @ApiParam({ name: 'declaracionId', description: 'ID de la declaración' })
  @ApiResponse({
    status: 200,
    description: 'PDF de transparencia generado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Declaración o usuario no encontrados',
  })
  async descargarPdfTransparencia(
    @Param('declaracionId') declaracionId: string,
    @Res() res: Response,
  ) {
    const declaracion = (await this.declaracionesService.findById(
      declaracionId,
    )) as DeclaracionDocumento;
    if (!declaracion) {
      throw new NotFoundException('Declaración no encontrada');
    }

    const usuarioId =
      typeof declaracion.usuario === 'string'
        ? declaracion.usuario
        : declaracion.usuario?.toString();

    if (!usuarioId) {
      throw new NotFoundException('Usuario no asociado a la declaración');
    }

    const usuario = await this.usuariosService.findById(usuarioId);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const declaracionObj =
      typeof declaracion.toObject === 'function'
        ? declaracion.toObject()
        : declaracion;

    const data: DeclarationPdfData = {
      declaracion: declaracionObj,
      usuario,
      declaracionId: declaracionObj._id?.toString() || declaracionId,
      year: declaracionObj.year,
      createdAt: declaracionObj.createdAt,
      finalizedAt: declaracionObj.finalizedAt || null,
      estatusDeclaracion: declaracionObj.estatusDeclaracion,
      metadata: declaracionObj.metadata,
    };

    const pdfBuffer = await this.documentosService.generateDeclaracionPdfBuffer(
      data,
      true,
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="declaracion-transparencia-${declaracionId}.pdf"`,
    });
    res.send(pdfBuffer);
  }
}
