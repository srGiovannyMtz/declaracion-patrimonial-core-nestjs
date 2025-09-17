import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { DeclaracionesService } from './declaraciones.service';
import { CreateDeclaracioneDto } from './dto/create-declaracione.dto';
import { UpdateDeclaracioneDto } from './dto/update-declaracione.dto';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Permissions } from 'src/auth/decorators/permissions.decorator';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { PermissionsGuard } from 'src/auth/guard/permissions.guard';
import { FilterDeclaracionesDto } from './dto/filtro-declaracion.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FinalizarDeclaracionDto } from './dto/finalizar-declaracion.dto';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';

@Controller('declaraciones')
export class DeclaracionesController {
  constructor(private readonly declaracionesService: DeclaracionesService) { }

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
  
}
