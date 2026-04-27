import { BadRequestException } from '@nestjs/common';
import { Model } from 'mongoose';
import { TIPO_DECLARACION_ENUM } from '../_utils/enum/tipoDeclaracion.enum';
import { Auditoria } from '../auditorias/entities/auditoria.entity';
import { DeclaracionDocumento } from '../declaraciones/schemas/declaracion.schema';
import { DashboardService } from './dashboard/dashboard.service';
import { DashboardWindowFactory } from './dashboard/dashboard-window.factory';
import { TipoReporteExcelEnum } from './enums/tipo-reporte.enum';
import { ReportesService } from './reportes.service';
import type {
  AuditoriaActividad,
  CompletitudAgg,
  ConteoEstatusAgg,
  ConteoPeriodoTipoAgg,
  PromedioResolucionAgg,
} from './types/dashboard.types';

type AggregateResult =
  | ConteoPeriodoTipoAgg[]
  | ConteoEstatusAgg[]
  | PromedioResolucionAgg[]
  | CompletitudAgg[];

const createDeclaracionModelMock = (
  aggregateResults: AggregateResult[],
): Model<DeclaracionDocumento> => {
  const aggregate = jest.fn();

  for (const result of aggregateResults) {
    aggregate.mockReturnValueOnce({
      exec: jest.fn().mockResolvedValue(result),
    });
  }

  return {
    aggregate,
    find: jest.fn(),
  } as unknown as Model<DeclaracionDocumento>;
};

const createAuditoriaModelMock = (
  logs: AuditoriaActividad[],
): Model<Auditoria> => {
  const exec = jest.fn().mockResolvedValue(logs);
  const lean = jest.fn().mockReturnValue({ exec });
  const limit = jest.fn().mockReturnValue({ lean });
  const sort = jest.fn().mockReturnValue({ limit });
  const find = jest.fn().mockReturnValue({ sort });

  return {
    find,
  } as unknown as Model<Auditoria>;
};

const createService = (
  aggregateResults: AggregateResult[],
  logs: AuditoriaActividad[] = [],
): ReportesService => {
  const declaracionModelMock = createDeclaracionModelMock(aggregateResults);
  const auditoriaModelMock = createAuditoriaModelMock(logs);
  const dashboardWindowFactory = new DashboardWindowFactory();
  const dashboardService = new DashboardService(
    declaracionModelMock,
    auditoriaModelMock,
    dashboardWindowFactory,
  );

  return new ReportesService(declaracionModelMock, dashboardService);
};

describe('ReportesService (characterization)', () => {
  it('debe mantener ventana móvil de 12 meses cuando no se envía month', async () => {
    const service = createService([[], [], [], []]);

    const response = await service.obtenerDashboardEstadisticas();

    expect(response.chartData).toHaveLength(12);
    expect(response.chartData.every((item) => 'month' in item)).toBe(true);
    expect(response.statusData).toEqual([
      { name: 'ABIERTA', value: 0 },
      { name: 'CONCLUIDA', value: 0 },
      { name: 'OMISO', value: 0 },
    ]);
    expect(response.pieData).toEqual([
      { name: 'Completadas', value: 0 },
      { name: 'Abiertas', value: 0 },
      { name: 'Omisas', value: 0 },
    ]);
  });

  it('debe devolver chartData diario cuando se envía month válido', async () => {
    const service = createService([
      [
        {
          _id: { bucketKey: '2026-04-01', tipo: TIPO_DECLARACION_ENUM.INICIAL },
          total: 2,
        },
        {
          _id: {
            bucketKey: '2026-04-01',
            tipo: TIPO_DECLARACION_ENUM.MODIFICACION,
          },
          total: 1,
        },
      ],
      [
        { _id: 'ABIERTA', total: 3 },
        { _id: 'CONCLUIDA', total: 5 },
        { _id: 'OMISO', total: 2 },
      ],
      [{ _id: null, avgDias: 2.5 }],
      [{ _id: null, total: 10, concluidas: 5 }],
    ]);

    const response = await service.obtenerDashboardEstadisticas('2026-04');

    expect(response.chartData).toHaveLength(30);
    expect(response.chartData[0]).toEqual({
      day: '1',
      inicial: 2,
      modificacion: 1,
      conclusion: 0,
    });
    expect(response.chartData.at(-1)).toEqual({
      day: '30',
      inicial: 0,
      modificacion: 0,
      conclusion: 0,
    });
    expect(response.pieData).toEqual([
      { name: 'Completadas', value: 5 },
      { name: 'Abiertas', value: 3 },
      { name: 'Omisas', value: 2 },
    ]);
  });

  it('debe devolver 29 días para febrero bisiesto', async () => {
    const service = createService([[], [], [], []]);

    const response = await service.obtenerDashboardEstadisticas('2024-02');

    expect(response.chartData).toHaveLength(29);
    expect(response.chartData[0]).toEqual({
      day: '1',
      inicial: 0,
      modificacion: 0,
      conclusion: 0,
    });
    expect(response.chartData.at(-1)).toEqual({
      day: '29',
      inicial: 0,
      modificacion: 0,
      conclusion: 0,
    });
  });

  it('debe lanzar BadRequestException cuando month no cumple formato YYYY-MM', async () => {
    const service = createService([[], [], [], []]);

    await expect(
      service.obtenerDashboardEstadisticas('2026-13'),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.obtenerDashboardEstadisticas('2026-13'),
    ).rejects.toThrow('El parámetro month debe tener formato YYYY-MM');
  });

  it('debe rechazar generarReporteExcel cuando fechaInicio es mayor que fechaFin', async () => {
    const service = createService([]);
    const dto = {
      fechaInicio: '2026-05-01T00:00:00.000Z',
      fechaFin: '2026-04-01T00:00:00.000Z',
      tiposDeclaracion: [TIPO_DECLARACION_ENUM.INICIAL],
      tipoReporte: TipoReporteExcelEnum.REPORTE_1,
    };

    await expect(service.generarReporteExcel(dto)).rejects.toThrow(
      new BadRequestException('La fechaInicio no puede ser mayor que fechaFin'),
    );
  });
});
