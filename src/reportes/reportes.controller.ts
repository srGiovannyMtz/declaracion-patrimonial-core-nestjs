import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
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
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({ summary: 'Obtener estadísticas para dashboard' })
  @ApiQuery({
    name: 'month',
    required: false,
    type: String,
    description:
      'Mes a consultar con formato YYYY-MM. Si se envía, chartData se desglosa por día del mes; si no se envía, se usa ventana de 12 meses móviles.',
    example: '2026-04',
  })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas del dashboard obtenidas correctamente',
  })
  @ApiResponse({
    status: 400,
    description: 'Parámetro month inválido. Use formato YYYY-MM',
  })
  async obtenerDashboardEstadisticas(@Query('month') month?: string) {
    return this.reportesService.obtenerDashboardEstadisticas(month);
  }

  @Post('excel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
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
    const { buffer, fileName } =
      await this.reportesService.generarReporteExcel(dto);

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': buffer.length.toString(),
    });

    return new StreamableFile(buffer);
  }
}
