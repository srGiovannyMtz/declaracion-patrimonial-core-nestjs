import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';
import { GenerarReporteExcelDto } from './dto/generar-reporte-excel.dto';
import { ReportesService } from './reportes.service';

@ApiTags('Reportes')
@ApiBearerAuth()
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR)
  @ApiOperation({ summary: 'Obtener estadísticas para dashboard' })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas del dashboard obtenidas correctamente',
  })
  async obtenerDashboardEstadisticas() {
    return this.reportesService.obtenerDashboardEstadisticas();
  }

  @Post('excel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR)
  @ApiOperation({ summary: 'Generar y descargar reporte en formato Excel' })
  @ApiBody({ type: GenerarReporteExcelDto })
  @ApiResponse({ status: 200, description: 'Archivo Excel generado' })
  @ApiResponse({
    status: 400,
    description: 'Parámetros inválidos para generar el reporte',
  })
  async generarExcel(
    @Body() dto: GenerarReporteExcelDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { buffer, fileName } = await this.reportesService.generarReporteExcel(
      dto,
    );

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': buffer.length.toString(),
    });

    return new StreamableFile(buffer);
  }
}
