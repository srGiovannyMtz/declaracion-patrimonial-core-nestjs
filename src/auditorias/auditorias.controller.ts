import { Controller, Get, Query } from '@nestjs/common';
import { AuditoriasService } from './auditorias.service';
import { ApiExcludeEndpoint } from '@nestjs/swagger';

@Controller('auditorias')
export class AuditoriasController {
  constructor(private readonly auditService: AuditoriasService) { }

  @ApiExcludeEndpoint()
  @Get('logs')
  async getLogs(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.auditService.findAll(page, limit);
  }

  @ApiExcludeEndpoint()
  @Get('logs/usuario')
  async getLogsByUsuario(
    @Query('usuario') usuario: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.auditService.findByUsuario(usuario, page, limit);
  }

  @ApiExcludeEndpoint()
  @Get('logs/ip')
  async getLogsByIp(
    @Query('ip') ip: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.auditService.findByIp(ip, page, limit);
  }

  @ApiExcludeEndpoint()
  @Get('stats')
  async getStats() {
    return this.auditService.getStats();
  }
}
