import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Auditoria } from 'src/auditorias/entities/auditoria.entity';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';
import { TIPO_DECLARACION_ENUM } from 'src/_utils/enum/tipoDeclaracion.enum';
import { DeclaracionDocumento } from 'src/declaraciones/schemas/declaracion.schema';
import { DashboardWindowFactory } from './dashboard-window.factory';
import type {
  AuditoriaActividad,
  CompletitudAgg,
  ConteoEstatusAgg,
  ConteoPeriodoTipoAgg,
  DashboardActivityRow,
  DashboardActivityStatus,
  DashboardChartBucket,
  DashboardChartGranularity,
  DashboardChartRow,
  DashboardPieRow,
  DashboardResponse,
  DashboardRendimientoRow,
  DashboardStatusRow,
  PromedioResolucionAgg,
} from '../types/dashboard.types';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel('declaraciones')
    private readonly declaracionModel: Model<DeclaracionDocumento>,
    @InjectModel(Auditoria.name)
    private readonly auditoriaModel: Model<Auditoria>,
    private readonly windowFactory: DashboardWindowFactory,
  ) {}

  async obtenerDashboardEstadisticas(
    month?: string,
  ): Promise<DashboardResponse> {
    const { fechaInicio, fechaFin, chartGranularity, chartBuckets } =
      this.windowFactory.resolverVentanaDashboard(month);

    const [chartData, statusData, recentActivities, rendimientoData]: [
      DashboardChartRow[],
      DashboardStatusRow[],
      DashboardActivityRow[],
      DashboardRendimientoRow[],
    ] = await Promise.all([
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
