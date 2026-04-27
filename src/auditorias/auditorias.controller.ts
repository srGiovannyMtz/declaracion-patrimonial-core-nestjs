import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditoriasService } from './auditorias.service';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiQuery, 
  ApiBearerAuth,
  ApiExcludeEndpoint 
} from '@nestjs/swagger';

@ApiTags('Auditorías')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('auditorias')
export class AuditoriasController {
  constructor(private readonly auditService: AuditoriasService) { }

  @ApiOperation({ 
    summary: 'Obtener logs de auditoría', 
    description: 'Retorna una lista paginada de todos los logs de auditoría del sistema' 
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    type: Number, 
    description: 'Número de página para paginación',
    example: 1 
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    type: Number, 
    description: 'Límite de resultados por página',
    example: 10 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de logs de auditoría obtenida exitosamente' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'No autorizado' 
  })
  @ApiResponse({ 
    status: 500, 
    description: 'Error interno del servidor' 
  })
  @Get('logs')
  async getLogs(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.auditService.findAll(page, limit);
  }

  @ApiOperation({ 
    summary: 'Obtener logs por usuario', 
    description: 'Retorna una lista paginada de logs de auditoría filtrados por nombre de usuario' 
  })
  @ApiQuery({ 
    name: 'usuario', 
    required: true, 
    type: String, 
    description: 'Nombre de usuario para filtrar',
    example: 'admin' 
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    type: Number, 
    description: 'Número de página para paginación',
    example: 1 
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    type: Number, 
    description: 'Límite de resultados por página',
    example: 10 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Logs de auditoría del usuario obtenidos exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Parámetro de usuario no proporcionado' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'No autorizado' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'No se encontraron logs para el usuario especificado' 
  })
  @Get('logs/usuario')
  async getLogsByUsuario(
    @Query('usuario') usuario: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.auditService.findByUsuario(usuario, page, limit);
  }

  @ApiOperation({ 
    summary: 'Obtener logs por IP', 
    description: 'Retorna una lista paginada de logs de auditoría filtrados por dirección IP' 
  })
  @ApiQuery({ 
    name: 'ip', 
    required: true, 
    type: String, 
    description: 'Dirección IP para filtrar',
    example: '192.168.1.100' 
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    type: Number, 
    description: 'Número de página para paginación',
    example: 1 
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    type: Number, 
    description: 'Límite de resultados por página',
    example: 10 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Logs de auditoría de la IP obtenidos exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Parámetro de IP no proporcionado' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'No autorizado' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'No se encontraron logs para la IP especificada' 
  })
  @Get('logs/ip')
  async getLogsByIp(
    @Query('ip') ip: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.auditService.findByIp(ip, page, limit);
  }

  @ApiOperation({ 
    summary: 'Obtener estadísticas de auditoría', 
    description: 'Retorna estadísticas generales del sistema de auditoría' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Estadísticas de auditoría obtenidas exitosamente' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'No autorizado' 
  })
  @ApiResponse({ 
    status: 500, 
    description: 'Error interno del servidor' 
  })
  @Get('stats')
  async getStats() {
    return this.auditService.getStats();
  }
}
