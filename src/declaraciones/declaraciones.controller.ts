import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, Res, NotFoundException, InternalServerErrorException } from '@nestjs/common';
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
import { Response } from 'express';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { DeclaracionDocumento } from './schemas/declaracion.schema';
import { DeclarationPdfData } from './pdf/declaration-pdf.generator';

@Controller('declaraciones')
export class DeclaracionesController {
  constructor(
    private readonly declaracionesService: DeclaracionesService,
    private readonly documentosService: DocumentosService,
    private readonly usuariosService: UsuariosService
  ) { }

  @Get('/filtro')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @Roles('CONSULTOR')
  @Permissions('VIEW_DECLARACION')
  filtrarUsuariosByValor(@Query('filter') filtro: string, @Query('page') page: number, @Query('pageSize') pageSize: number) {
    return this.declaracionesService.filtrarDeclaracionesByValor(filtro, page, pageSize);
  }

  @Post('/crear-declaracion')
  create(@Body() createDeclaracioneDto: CreateDeclaracioneDto) {
    return this.declaracionesService.generarNuevaDeclaracion(createDeclaracioneDto);
  }

  @Patch('/actualizar-declaracion')
  actualizarDeclaracion(@Body() updateDeclaracioneDto: UpdateDeclaracioneDto) {
    return this.declaracionesService.updateDeclaracion(updateDeclaracioneDto);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.declaracionesService.findById(id);
  }

  @Get('usuario/:num_empleado/paginado')
  findAllByUsuarioPaginated(@Param('num_empleado') num_empleado: string, @Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    return this.declaracionesService.findAllByNumEmpleadoPaginated(num_empleado, page, limit);
  }

  @Get('resumen/usuario/:num_empleado')
  resumenUsuario(@Param('num_empleado') num_empleado: string) {
    return this.declaracionesService.getResumenDeclaraciones(num_empleado);
  }

  @Post("filtrar")
  async filtrar(@Body() filtros: FilterDeclaracionesDto) {
    const { page = 1, limit = 10, ...rest } = filtros;
    return this.declaracionesService.filtrarDeclaracionesAvanzado(rest, page, limit);
  }

  @Post("transparencia")
  async transparencia(@Body() filtros: any) {
    const { page = 1, limit = 10, ...rest } = filtros;
    return this.declaracionesService.filtrarDeclaracionesTransparencia(rest, page, limit);
  }

  @Patch('finalizar')
  @ApiOperation({ summary: 'Finalizar o cambiar estatus de una declaración' })
  @ApiResponse({
    status: 200,
    description: 'Declaración finalizada exitosamente'
  })
  @ApiResponse({
    status: 400,
    description: 'Solicitud inválida o transición de estatus no permitida'
  })
  @ApiResponse({
    status: 404,
    description: 'Declaración no encontrada'
  })
  async finalizarDeclaracion(
    @Body() finalizarDto: FinalizarDeclaracionDto
  ) {
    try {
      const resultado = await this.declaracionesService.finalizarDeclaracion(finalizarDto);

      return {
        success: true,
        message: 'Declaración actualizada exitosamente',
        data: resultado
      };
    } catch (error) {
      throw error;
    }
  }

  @Patch('reabrir/:id')
  @ApiOperation({ summary: 'Reabrir una declaración concluida' })
  async reabrirDeclaracion(
    @Param('id') declaracionId: string,
    @Body('usuarioId') usuarioId?: string
  ) {
    try {
      const resultado = await this.declaracionesService.finalizarDeclaracion({
        declaracionId,
        nuevoEstatus: EstatusDeclaracionEnum.ABIERTA,
        usuarioId
      });

      return {
        success: true,
        message: 'Declaración reabierta exitosamente',
        data: resultado
      };
    } catch (error) {
      throw error;
    }
  }

  @Get(':declaracionId/descargar-acuse/:usuarioId')
  async descargarAcuse(
    @Param('declaracionId') declaracionId: string,
    @Param('usuarioId') usuarioId: string,
    @Res() res: Response
  ) {
    const declaracion = await this.declaracionesService.findById(declaracionId) as DeclaracionDocumento;
    const usuario = await this.usuariosService.findById(usuarioId);
    if (!declaracion || !usuario) {
      throw new NotFoundException('Declaración o usuario no encontrados');
    }
    const pdfBuffer = await this.documentosService.generateAcuseDeclaracionBuffer(declaracion, usuario.nombre);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="acuse-declaracion-${declaracion._id}.pdf"`,
    });
    res.send(pdfBuffer);
  }

  @Get(':id/validar')
  async validarDeclaracion(@Param('id') id: string) {
    return this.declaracionesService.validarDeclaracionCompleta(id);
  }

  @Get(':declaracionId/descargar-pdf')
  @ApiOperation({ summary: 'Descargar PDF interno de la declaración patrimonial' })
  @ApiParam({ name: 'declaracionId', description: 'ID de la declaración' })
  @ApiResponse({ status: 200, description: 'PDF generado exitosamente' })
  @ApiResponse({ status: 404, description: 'Declaración o usuario no encontrados' })
  async descargarPdfInterno(
    @Param('declaracionId') declaracionId: string,
    @Res() res: Response,
  ) {
    const declaracion = await this.declaracionesService.findById(declaracionId) as DeclaracionDocumento;
    if (!declaracion) {
      throw new NotFoundException('Declaración no encontrada');
    }

    const usuarioId = typeof declaracion.usuario === 'string'
      ? declaracion.usuario
      : declaracion.usuario?.toString();

    if (!usuarioId) {
      throw new NotFoundException('Usuario no asociado a la declaración');
    }

    const usuario = await this.usuariosService.findById(usuarioId);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const declaracionObj = typeof declaracion.toObject === 'function' ? declaracion.toObject() : declaracion;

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

    const pdfBuffer = await this.documentosService.generateDeclaracionPdfBuffer(data, false);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="declaracion-patrimonial-${declaracionId}.pdf"`,
    });
    res.send(pdfBuffer);
  }

  @Get(':declaracionId/descargar-pdf-transparencia')
  @ApiOperation({ summary: 'Descargar PDF de transparencia de la declaración patrimonial' })
  @ApiParam({ name: 'declaracionId', description: 'ID de la declaración' })
  @ApiResponse({ status: 200, description: 'PDF de transparencia generado exitosamente' })
  @ApiResponse({ status: 404, description: 'Declaración o usuario no encontrados' })
  async descargarPdfTransparencia(
    @Param('declaracionId') declaracionId: string,
    @Res() res: Response,
  ) {
    const declaracion = await this.declaracionesService.findById(declaracionId) as DeclaracionDocumento;
    if (!declaracion) {
      throw new NotFoundException('Declaración no encontrada');
    }

    const usuarioId = typeof declaracion.usuario === 'string'
      ? declaracion.usuario
      : declaracion.usuario?.toString();

    if (!usuarioId) {
      throw new NotFoundException('Usuario no asociado a la declaración');
    }

    const usuario = await this.usuariosService.findById(usuarioId);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const declaracionObj = typeof declaracion.toObject === 'function' ? declaracion.toObject() : declaracion;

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

    const pdfBuffer = await this.documentosService.generateDeclaracionPdfBuffer(data, true);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="declaracion-transparencia-${declaracionId}.pdf"`,
    });
    res.send(pdfBuffer);
  }

}
