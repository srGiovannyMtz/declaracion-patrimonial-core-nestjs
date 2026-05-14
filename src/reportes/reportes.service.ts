import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as ExcelJS from 'exceljs';
import { Model } from 'mongoose';
import { DeclaracionDocumento } from 'src/declaraciones/schemas/declaracion.schema';
import { DashboardService } from './dashboard/dashboard.service';
import { GenerarReporteExcelDto } from './dto/generar-reporte-excel.dto';
import { TipoReporteExcelEnum } from './enums/tipo-reporte.enum';
import type { DashboardResponse } from './types/dashboard.types';
import type {
  DeclaracionReporte,
  DependenciaReporte,
  Reporte1Row,
  Reporte2Row,
} from './types/excel.types';

@Injectable()
export class ReportesService {
  constructor(
    @InjectModel('declaraciones')
    private readonly declaracionModel: Model<DeclaracionDocumento>,
    private readonly dashboardService: DashboardService,
  ) {}

  async obtenerDashboardEstadisticas(
    month?: string,
  ): Promise<DashboardResponse> {
    return this.dashboardService.obtenerDashboardEstadisticas(month);
  }

  async generarReporteExcel(
    dto: GenerarReporteExcelDto,
  ): Promise<{ buffer: Buffer; fileName: string }> {
    const fechaInicio = new Date(dto.fechaInicio);
    const fechaFin = new Date(dto.fechaFin);

    if (fechaInicio > fechaFin) {
      throw new BadRequestException(
        'La fechaInicio no puede ser mayor que fechaFin',
      );
    }

    const declaraciones = await this.obtenerDeclaracionesFiltradas(
      dto,
      fechaInicio,
      fechaFin,
    );

    if (dto.tipoReporte === TipoReporteExcelEnum.REPORTE_1) {
      const rows = this.construirRowsReporte1(declaraciones);
      const buffer = await this.generarExcelReporte1(rows);

      return {
        buffer,
        fileName: this.generarNombreArchivo('reporte_1', fechaInicio, fechaFin),
      };
    }

    const rows = this.construirRowsReporte2(declaraciones);
    const buffer = await this.generarExcelReporte2(rows);

    return {
      buffer,
      fileName: this.generarNombreArchivo('reporte_2', fechaInicio, fechaFin),
    };
  }

  private async obtenerDeclaracionesFiltradas(
    dto: GenerarReporteExcelDto,
    fechaInicio: Date,
    fechaFin: Date,
  ): Promise<DeclaracionReporte[]> {
    const query = {
      createdAt: {
        $gte: fechaInicio,
        $lte: fechaFin,
      },
      'metadata.tipo': {
        $in: dto.tiposDeclaracion,
      },
    };

    const declaraciones = await this.declaracionModel
      .find(query, {
        _id: 1,
        metadata: 1,
        usuario: 1,
      })
      .populate({
        path: 'usuario',
        select: 'num_empleado nombre dependencia nombramiento',
        populate: {
          path: 'dependencia',
          model: 'CatalogoDependencia',
          select: 'dependencia clave descripcion',
        },
      })
      .sort({ createdAt: 1 })
      .lean()
      .exec();

    return declaraciones as unknown as DeclaracionReporte[];
  }

  private construirRowsReporte1(
    declaraciones: DeclaracionReporte[],
  ): Reporte1Row[] {
    const appUrl = (process.env.APP_URL || 'http://localhost:3001').replace(/\/+$/, '');
    const rows = declaraciones.map((declaracion) => ({
      numeroEmpleado: this.toSafeString(declaracion.usuario?.num_empleado),
      nombreCompleto: this.toSafeString(declaracion.usuario?.nombre),
      nombramiento: this.toSafeString(declaracion.usuario?.nombramiento),
      dependencia: this.obtenerNombreDependencia(declaracion.usuario?.dependencia, declaracion.metadata?.institucion),
      tipoDeclaracion: this.toSafeString(declaracion.metadata?.tipo),
      folioInicial: this.toSafeString(declaracion._id),
      linkTransparencia: `${appUrl}/api/declaraciones/${this.toSafeString(declaracion._id).replace(/"/g, '')}/descargar-pdf-transparencia`,
    }));

    return rows.sort((a, b) => {
      const byNumeroEmpleado = a.numeroEmpleado.localeCompare(
        b.numeroEmpleado,
        'es',
      );
      if (byNumeroEmpleado !== 0) {
        return byNumeroEmpleado;
      }

      return a.tipoDeclaracion.localeCompare(b.tipoDeclaracion, 'es');
    });
  }

  private construirRowsReporte2(
    declaraciones: DeclaracionReporte[],
  ): Reporte2Row[] {
    const groupedRows = new Map<string, Reporte2Row>();

    for (const declaracion of declaraciones) {
      const tipoDeclaracion = this.toSafeString(declaracion.metadata?.tipo);
      const usuarioId = this.toSafeString(
        declaracion.usuario?._id ?? declaracion.usuario?.num_empleado,
        'SIN_USUARIO',
      );
      const key = `${usuarioId}::${tipoDeclaracion}`;

      if (!groupedRows.has(key)) {
        groupedRows.set(key, {
          numeroEmpleado: this.toSafeString(declaracion.usuario?.num_empleado),
          nombreCompleto: this.toSafeString(declaracion.usuario?.nombre),
          dependencia: this.obtenerNombreDependencia(
            declaracion.usuario?.dependencia,
            declaracion.metadata?.institucion,
          ),
          nombramiento: this.toSafeString(declaracion.usuario?.nombramiento),
          tipoDeclaracion,
          total: 0,
        });
      }

      const row = groupedRows.get(key);
      if (row) {
        row.total += 1;
      }
    }

    return Array.from(groupedRows.values()).sort((a, b) => {
      const byNumeroEmpleado = a.numeroEmpleado.localeCompare(
        b.numeroEmpleado,
        'es',
      );

      if (byNumeroEmpleado !== 0) {
        return byNumeroEmpleado;
      }

      return a.tipoDeclaracion.localeCompare(b.tipoDeclaracion, 'es');
    });
  }

  private async generarExcelReporte1(rows: Reporte1Row[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte 1');

    worksheet.columns = [
      { header: 'Número empleado', key: 'numeroEmpleado', width: 20 },
      { header: 'Nombre completo', key: 'nombreCompleto', width: 35 },
      { header: 'Nombramiento', key: 'nombramiento', width: 30 },
      { header: 'Dependencia', key: 'dependencia', width: 35 },
      { header: 'Tipo de declaración', key: 'tipoDeclaracion', width: 22 },
      { header: 'Folio inicial', key: 'folioInicial', width: 28 },
      { header: 'Link de Transparencia', key: 'linkTransparencia', width: 60 },
    ];

    rows.forEach((row, index) => {
      const excelRow = worksheet.addRow(row);
      const linkCell = excelRow.getCell(7);
      if (row.linkTransparencia) {
        linkCell.value = row.linkTransparencia;
      }
    });
    this.formatearWorksheet(worksheet, 'A1', 'G1');

    return this.exportarWorkbook(workbook);
  }

  private async generarExcelReporte2(rows: Reporte2Row[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte 2');

    worksheet.columns = [
      { header: 'Número empleado', key: 'numeroEmpleado', width: 20 },
      { header: 'Nombre completo', key: 'nombreCompleto', width: 35 },
      { header: 'Dependencia', key: 'dependencia', width: 35 },
      { header: 'Nombramiento', key: 'nombramiento', width: 25 },
      { header: 'Tipo de declaración', key: 'tipoDeclaracion', width: 22 },
      { header: 'Total', key: 'total', width: 12 },
    ];

    rows.forEach((row) => worksheet.addRow(row));
    this.formatearWorksheet(worksheet, 'A1', 'F1');

    return this.exportarWorkbook(workbook);
  }

  private formatearWorksheet(
    worksheet: ExcelJS.Worksheet,
    filterFrom: string,
    filterTo: string,
  ): void {
    const headerRow = worksheet.getRow(1);

    headerRow.eachCell((cell) => {
      cell.font = {
        bold: true,
        color: { argb: 'FFFFFFFF' },
      };
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'center',
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1F4E78' },
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });

    headerRow.height = 22;
    worksheet.autoFilter = {
      from: filterFrom,
      to: filterTo,
    };
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];
    this.ajustarAnchoColumnas(worksheet);
  }

  private ajustarAnchoColumnas(worksheet: ExcelJS.Worksheet): void {
    worksheet.columns.forEach((column) => {
      let maxLength = 12;

      if (!column.eachCell) {
        return;
      }

      column.eachCell({ includeEmpty: true }, (cell) => {
        const cellValue = this.toSafeString(cell.value, '');
        maxLength = Math.max(maxLength, cellValue.length + 2);
      });

      column.width = Math.min(maxLength, 50);
    });
  }

  private async exportarWorkbook(workbook: ExcelJS.Workbook): Promise<Buffer> {
    const fileBuffer = await workbook.xlsx.writeBuffer();

    return Buffer.isBuffer(fileBuffer)
      ? fileBuffer
      : Buffer.from(fileBuffer as ArrayBuffer);
  }

  private generarNombreArchivo(
    prefijo: string,
    fechaInicio: Date,
    fechaFin: Date,
  ): string {
    const inicio = fechaInicio.toISOString().slice(0, 10);
    const fin = fechaFin.toISOString().slice(0, 10);

    return `${prefijo}_${inicio}_${fin}.xlsx`;
  }

  private obtenerNombreDependencia(
    dependencia: string | DependenciaReporte | null | undefined,
    institucion?: string,
  ): string {
    if (typeof dependencia === 'string') {
      return this.toSafeString(dependencia);
    }

    return this.toSafeString(
      dependencia?.dependencia ?? dependencia?.descripcion ?? institucion,
    );
  }

  private stringifySeguro(value: unknown): string {
    if (value === null || value === undefined) {
      return '';
    }

    try {
      return JSON.stringify(value);
    } catch {
      return '';
    }
  }

  private toSafeString(value: unknown, fallback = 'N/A'): string {
    if (value === null || value === undefined) {
      return fallback;
    }

    if (typeof value === 'string') {
      const parsed = value.trim();
      return parsed.length > 0 ? parsed : fallback;
    }

    if (
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      typeof value === 'bigint'
    ) {
      const parsed = `${value}`.trim();
      return parsed.length > 0 ? parsed : fallback;
    }

    if (value instanceof Date) {
      const parsed = value.toISOString().trim();
      return parsed.length > 0 ? parsed : fallback;
    }

    const parsed = this.stringifySeguro(value).trim();
    return parsed.length > 0 ? parsed : fallback;
  }
}
