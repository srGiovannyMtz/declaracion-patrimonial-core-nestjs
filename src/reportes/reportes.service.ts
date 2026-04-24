import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as ExcelJS from 'exceljs';
import { Auditoria } from 'src/auditorias/entities/auditoria.entity';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';
import { TIPO_DECLARACION_ENUM } from 'src/_utils/enum/tipoDeclaracion.enum';
import { DeclaracionDocumento } from 'src/declaraciones/schemas/declaracion.schema';
import { GenerarReporteExcelDto } from './dto/generar-reporte-excel.dto';
import { TipoReporteExcelEnum } from './enums/tipo-reporte.enum';

type UsuarioReporte = {
  _id?: unknown;
  num_empleado?: string;
  nombre?: string;
  dependencia?: string;
  nombramiento?: string;
};

type DeclaracionReporte = {
  _id: unknown;
  metadata?: {
    tipo?: string;
  };
  usuario?: UsuarioReporte | null;
};

type Reporte1Row = {
  numeroEmpleado: string;
  nombreCompleto: string;
  tipoDeclaracion: string;
  folioInicial: string;
};

type Reporte2Row = {
  numeroEmpleado: string;
  nombreCompleto: string;
  dependencia: string;
  nombramiento: string;
  tipoDeclaracion: string;
  total: number;
};

type DashboardChartRowBase = {
  inicial: number;
  modificacion: number;
  conclusion: number;
};

type DashboardChartMonthRow = DashboardChartRowBase & {
  month: string;
};

type DashboardChartDayRow = DashboardChartRowBase & {
  day: string;
};

type DashboardChartRow = DashboardChartMonthRow | DashboardChartDayRow;

type DashboardStatusRow = {
  name: 'ABIERTA' | 'CONCLUIDA' | 'OMISO';
  value: number;
};

type DashboardPieRow = {
  name: 'Completadas' | 'Abiertas' | 'Omisas';
  value: number;
};

type DashboardActivityStatus = 'success' | 'error' | 'warning' | 'info';

type DashboardActivityRow = {
  id: string;
  user: string;
  action: string;
  time: string;
  status: DashboardActivityStatus;
};

type DashboardRendimientoRow = {
  label: string;
  value: string;
  target: string;
  progress: number;
};

type DashboardResponse = {
  chartData: DashboardChartRow[];
  pieData: DashboardPieRow[];
  statusData: DashboardStatusRow[];
  recentActivities: DashboardActivityRow[];
  rendimientoData: DashboardRendimientoRow[];
  generatedAt: string;
};

type DashboardChartGranularity = 'month' | 'day';

type DashboardChartBucket = {
  key: string;
  label: string;
};

type DashboardWindow = {
  fechaInicio: Date;
  fechaFin: Date;
  chartGranularity: DashboardChartGranularity;
  chartBuckets: DashboardChartBucket[];
};

type ConteoPeriodoTipoAgg = {
  _id: {
    bucketKey: string;
    tipo: string;
  };
  total: number;
};

type ConteoEstatusAgg = {
  _id: string;
  total: number;
};

type PromedioResolucionAgg = {
  _id: null;
  avgDias: number;
};

type CompletitudAgg = {
  _id: null;
  total: number;
  concluidas: number;
};

type AuditoriaActividad = {
  _id?: unknown;
  usuario?: string;
  endpoint?: string;
  method?: string;
  consulta?: string;
  status_code?: number;
  timestamp?: Date | string;
  createdAt?: Date | string;
  params?: unknown;
};

@Injectable()
export class ReportesService {
  constructor(
    @InjectModel('declaraciones')
    private readonly declaracionModel: Model<DeclaracionDocumento>,
    @InjectModel(Auditoria.name)
    private readonly auditoriaModel: Model<Auditoria>,
  ) {}

  async obtenerDashboardEstadisticas(
    month?: string,
  ): Promise<DashboardResponse> {
    const { fechaInicio, fechaFin, chartGranularity, chartBuckets } =
      this.resolverVentanaDashboard(month);

    const [chartData, statusData, recentActivities, rendimientoData] =
      await Promise.all([
        this.obtenerChartData(
          fechaInicio,
          fechaFin,
          chartGranularity,
          chartBuckets,
        ),
        this.obtenerStatusData(fechaInicio, fechaFin),
        this.obtenerRecentActivities(fechaInicio, fechaFin),
        this.obtenerRendimientoData(fechaInicio, fechaFin),
      ]);

    return {
      chartData,
      pieData: this.construirPieData(statusData),
      statusData,
      recentActivities,
      rendimientoData,
      generatedAt: new Date().toISOString(),
    };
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

  private async obtenerChartData(
    fechaInicio: Date,
    fechaFin: Date,
    chartGranularity: DashboardChartGranularity,
    chartBuckets: DashboardChartBucket[],
  ): Promise<DashboardChartRow[]> {
    const bucketProjection =
      chartGranularity === 'day'
        ? {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$createdAt',
              timezone: 'UTC',
            },
          }
        : {
            $dateToString: {
              format: '%Y-%m',
              date: '$createdAt',
              timezone: 'UTC',
            },
          };

    const conteosPorTipo = await this.declaracionModel
      .aggregate<ConteoPeriodoTipoAgg>([
        {
          $match: {
            createdAt: { $gte: fechaInicio, $lt: fechaFin },
            estatusDeclaracion: { $ne: EstatusDeclaracionEnum.CANCELADA },
          },
        },
        {
          $group: {
            _id: {
              bucketKey: bucketProjection,
              tipo: '$metadata.tipo',
            },
            total: { $sum: 1 },
          },
        },
      ])
      .exec();

    const chartMap = new Map<string, DashboardChartRow>();
    for (const chartBucket of chartBuckets) {
      if (chartGranularity === 'day') {
        chartMap.set(chartBucket.key, {
          day: chartBucket.label,
          inicial: 0,
          modificacion: 0,
          conclusion: 0,
        });
      } else {
        chartMap.set(chartBucket.key, {
          month: chartBucket.label,
          inicial: 0,
          modificacion: 0,
          conclusion: 0,
        });
      }
    }

    for (const item of conteosPorTipo) {
      const row = chartMap.get(item._id.bucketKey);
      if (!row) {
        continue;
      }

      const tipoNormalizado = this.normalizarToken(item._id.tipo);
      if (
        tipoNormalizado === this.normalizarToken(TIPO_DECLARACION_ENUM.INICIAL)
      ) {
        row.inicial += item.total;
      } else if (
        tipoNormalizado ===
        this.normalizarToken(TIPO_DECLARACION_ENUM.MODIFICACION)
      ) {
        row.modificacion += item.total;
      } else if (
        tipoNormalizado ===
        this.normalizarToken(TIPO_DECLARACION_ENUM.CONCLUSION)
      ) {
        row.conclusion += item.total;
      }
    }

    return chartBuckets.map(({ key }) => chartMap.get(key)!);
  }

  private async obtenerStatusData(
    fechaInicio: Date,
    fechaFin: Date,
  ): Promise<DashboardStatusRow[]> {
    const conteos = await this.declaracionModel
      .aggregate<ConteoEstatusAgg>([
        {
          $match: {
            createdAt: { $gte: fechaInicio, $lt: fechaFin },
            estatusDeclaracion: {
              $in: [
                EstatusDeclaracionEnum.ABIERTA,
                EstatusDeclaracionEnum.CONCLUIDA,
                EstatusDeclaracionEnum.OMISO,
              ],
            },
          },
        },
        {
          $group: {
            _id: '$estatusDeclaracion',
            total: { $sum: 1 },
          },
        },
      ])
      .exec();

    const conteosPorEstatus = new Map<string, number>();
    for (const item of conteos) {
      conteosPorEstatus.set(this.normalizarToken(item._id), item.total);
    }

    return [
      {
        name: 'ABIERTA',
        value:
          conteosPorEstatus.get(
            this.normalizarToken(EstatusDeclaracionEnum.ABIERTA),
          ) ?? 0,
      },
      {
        name: 'CONCLUIDA',
        value:
          conteosPorEstatus.get(
            this.normalizarToken(EstatusDeclaracionEnum.CONCLUIDA),
          ) ?? 0,
      },
      {
        name: 'OMISO',
        value:
          conteosPorEstatus.get(
            this.normalizarToken(EstatusDeclaracionEnum.OMISO),
          ) ?? 0,
      },
    ];
  }

  private construirPieData(
    statusData: DashboardStatusRow[],
  ): DashboardPieRow[] {
    const valueByStatus = new Map(
      statusData.map((item) => [item.name, item.value]),
    );

    return [
      {
        name: 'Completadas',
        value: valueByStatus.get('CONCLUIDA') ?? 0,
      },
      {
        name: 'Abiertas',
        value: valueByStatus.get('ABIERTA') ?? 0,
      },
      {
        name: 'Omisas',
        value: valueByStatus.get('OMISO') ?? 0,
      },
    ];
  }

  private async obtenerRecentActivities(
    fechaInicio: Date,
    fechaFin: Date,
    limit = 5,
  ): Promise<DashboardActivityRow[]> {
    const logs = (await this.auditoriaModel
      .find(
        {
          $or: [
            { timestamp: { $gte: fechaInicio, $lt: fechaFin } },
            {
              $and: [
                {
                  $or: [{ timestamp: { $exists: false } }, { timestamp: null }],
                },
                { createdAt: { $gte: fechaInicio, $lt: fechaFin } },
              ],
            },
          ],
        },
        {
          _id: 1,
          usuario: 1,
          endpoint: 1,
          method: 1,
          consulta: 1,
          status_code: 1,
          timestamp: 1,
          createdAt: 1,
          params: 1,
        },
      )
      .sort({ timestamp: -1, createdAt: -1 })
      .limit(limit * 12)
      .lean()
      .exec()) as unknown as AuditoriaActividad[];

    return logs
      .filter((log) => !this.contieneCancelacion(log))
      .slice(0, limit)
      .map((log) => ({
        id: this.toSafeString(log._id),
        user: this.toSafeString(log.usuario, 'Sistema'),
        action: this.resolverAccionActividad(log),
        time: this.formatearTiempoRelativo(log.timestamp ?? log.createdAt),
        status: this.mapearEstadoActividad(log.status_code),
      }));
  }

  private async obtenerRendimientoData(
    fechaInicio: Date,
    fechaFin: Date,
  ): Promise<DashboardRendimientoRow[]> {
    const [promedioResolucion, completitud] = await Promise.all([
      this.declaracionModel
        .aggregate<PromedioResolucionAgg>([
          {
            $match: {
              estatusDeclaracion: EstatusDeclaracionEnum.CONCLUIDA,
              finalizedAt: { $gte: fechaInicio, $lt: fechaFin },
            },
          },
          {
            $project: {
              dias: {
                $divide: [
                  { $subtract: ['$finalizedAt', '$createdAt'] },
                  1000 * 60 * 60 * 24,
                ],
              },
            },
          },
          {
            $group: {
              _id: null,
              avgDias: { $avg: '$dias' },
            },
          },
        ])
        .exec(),
      this.declaracionModel
        .aggregate<CompletitudAgg>([
          {
            $match: {
              createdAt: { $gte: fechaInicio, $lt: fechaFin },
              estatusDeclaracion: {
                $in: [
                  EstatusDeclaracionEnum.ABIERTA,
                  EstatusDeclaracionEnum.CONCLUIDA,
                  EstatusDeclaracionEnum.OMISO,
                ],
              },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              concluidas: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        '$estatusDeclaracion',
                        EstatusDeclaracionEnum.CONCLUIDA,
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ])
        .exec(),
    ]);

    const promedioDias = Number(promedioResolucion[0]?.avgDias ?? 0);
    const total = Number(completitud[0]?.total ?? 0);
    const concluidas = Number(completitud[0]?.concluidas ?? 0);
    const tasaCompletitud = total > 0 ? (concluidas / total) * 100 : 0;

    return [
      {
        label: 'Tiempo promedio de resolución',
        value: this.formatearDuracionResolucion(promedioDias),
        target: 'N/A',
        progress: 0,
      },
      {
        label: 'Tasa de completitud',
        value: `${tasaCompletitud.toFixed(1)}%`,
        target: 'N/A',
        progress: Math.round(tasaCompletitud),
      },
    ];
  }

  private contieneCancelacion(log: AuditoriaActividad): boolean {
    const contenido = this.normalizarToken(
      [
        log.consulta ?? '',
        log.endpoint ?? '',
        this.stringifySeguro(log.params),
      ].join(' '),
    );

    return contenido.includes('CANCEL');
  }

  private resolverAccionActividad(log: AuditoriaActividad): string {
    const endpoint = this.toSafeString(log.endpoint, '').toLowerCase();

    if (endpoint.includes('/declaraciones/crear-declaracion')) {
      return 'Declaración enviada';
    }

    if (endpoint.includes('/declaraciones/actualizar-declaracion')) {
      return 'Nueva modificación';
    }

    if (endpoint.includes('/declaraciones/finalizar')) {
      return 'Declaración concluida';
    }

    if (endpoint.includes('/media/upload')) {
      return 'Documento subido';
    }

    if (endpoint.includes('/reportes/excel')) {
      return 'Reporte generado';
    }

    if (
      log.consulta &&
      !/^\s*(GET|POST|PUT|PATCH|DELETE)\b/i.test(log.consulta)
    ) {
      return this.toSafeString(log.consulta, 'Actividad registrada');
    }

    const metodo = this.toSafeString(log.method, '').toUpperCase();
    const detalle = this.toSafeString(log.endpoint, 'actividad').trim();
    const action = `${metodo} ${detalle}`.trim();
    return action.length > 0 ? action : 'Actividad registrada';
  }

  private mapearEstadoActividad(statusCode?: number): DashboardActivityStatus {
    if (!statusCode) {
      return 'info';
    }

    if (statusCode >= 500) {
      return 'error';
    }

    if (statusCode >= 400) {
      return 'warning';
    }

    if (statusCode >= 200 && statusCode < 300) {
      return 'success';
    }

    return 'info';
  }

  private formatearTiempoRelativo(value?: Date | string): string {
    if (!value) {
      return 'Hace un momento';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'Hace un momento';
    }

    const diffMs = Math.max(0, Date.now() - date.getTime());
    const minutes = Math.floor(diffMs / (1000 * 60));

    if (minutes < 1) {
      return 'Hace un momento';
    }

    if (minutes < 60) {
      return `Hace ${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `Hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    }

    const days = Math.floor(hours / 24);
    if (days < 30) {
      return `Hace ${days} ${days === 1 ? 'día' : 'días'}`;
    }

    const months = Math.floor(days / 30);
    if (months < 12) {
      return `Hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
    }

    const years = Math.floor(days / 365);
    return `Hace ${years} ${years === 1 ? 'año' : 'años'}`;
  }

  private resolverVentanaDashboard(month?: string): DashboardWindow {
    if (!month) {
      return this.obtenerVentana12MesesMoviles();
    }

    return this.obtenerVentanaMensual(month);
  }

  private obtenerVentana12MesesMoviles(): DashboardWindow {
    const now = new Date();
    const fechaInicio = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1),
    );
    const fechaFin = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
    );

    const formatter = new Intl.DateTimeFormat('es-MX', {
      month: 'long',
      timeZone: 'UTC',
    });

    const chartBuckets: DashboardChartBucket[] = [];

    for (let i = 0; i < 12; i += 1) {
      const monthDate = new Date(
        Date.UTC(
          fechaInicio.getUTCFullYear(),
          fechaInicio.getUTCMonth() + i,
          1,
        ),
      );

      const monthKey = this.toMonthKeyUtc(monthDate);
      const rawLabel = formatter.format(monthDate);
      const monthLabel = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);

      chartBuckets.push({
        key: monthKey,
        label: monthLabel,
      });
    }

    return {
      fechaInicio,
      fechaFin,
      chartGranularity: 'month',
      chartBuckets,
    };
  }

  private obtenerVentanaMensual(month: string): DashboardWindow {
    const monthValue = this.toSafeString(month, '').trim();
    const monthMatch = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(monthValue);

    if (!monthMatch) {
      throw new BadRequestException(
        'El parámetro month debe tener formato YYYY-MM',
      );
    }

    const year = Number(monthMatch[1]);
    const monthIndex = Number(monthMatch[2]) - 1;

    const fechaInicio = new Date(Date.UTC(year, monthIndex, 1));
    const fechaFin = new Date(Date.UTC(year, monthIndex + 1, 1));
    const diasEnMes = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

    const chartBuckets: DashboardChartBucket[] = [];

    for (let day = 1; day <= diasEnMes; day += 1) {
      const dayDate = new Date(Date.UTC(year, monthIndex, day));

      chartBuckets.push({
        key: this.toDayKeyUtc(dayDate),
        label: String(day),
      });
    }

    return {
      fechaInicio,
      fechaFin,
      chartGranularity: 'day',
      chartBuckets,
    };
  }

  private formatearDuracionResolucion(dias: number): string {
    if (!Number.isFinite(dias) || dias <= 0) {
      return '0 min';
    }

    const totalMinutos = dias * 24 * 60;

    if (totalMinutos < 60) {
      return `${totalMinutos.toFixed(1)} min`;
    }

    if (totalMinutos < 24 * 60) {
      const horas = totalMinutos / 60;
      return `${horas.toFixed(1)} h`;
    }

    return `${dias.toFixed(1)} días`;
  }

  private toMonthKeyUtc(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  private toDayKeyUtc(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private normalizarToken(value: unknown): string {
    return this.toSafeString(value, '')
      .normalize('NFD')
      .replace(/[^\w\s]/g, '')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .trim();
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
      .populate('usuario', 'num_empleado nombre dependencia nombramiento')
      .sort({ createdAt: 1 })
      .lean()
      .exec();

    return declaraciones as unknown as DeclaracionReporte[];
  }

  private construirRowsReporte1(
    declaraciones: DeclaracionReporte[],
  ): Reporte1Row[] {
    const rows = declaraciones.map((declaracion) => ({
      numeroEmpleado: this.toSafeString(declaracion.usuario?.num_empleado),
      nombreCompleto: this.toSafeString(declaracion.usuario?.nombre),
      tipoDeclaracion: this.toSafeString(declaracion.metadata?.tipo),
      folioInicial: this.toSafeString(declaracion._id),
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
          dependencia: this.toSafeString(declaracion.usuario?.dependencia),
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
      { header: 'Tipo de declaración', key: 'tipoDeclaracion', width: 22 },
      { header: 'Folio inicial', key: 'folioInicial', width: 28 },
    ];

    rows.forEach((row) => worksheet.addRow(row));
    this.formatearWorksheet(worksheet, 'A1', 'D1');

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
