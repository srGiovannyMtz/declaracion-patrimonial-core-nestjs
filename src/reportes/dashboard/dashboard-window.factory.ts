import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  DashboardChartBucket,
  DashboardWindow,
} from '../types/dashboard.types';

@Injectable()
export class DashboardWindowFactory {
  resolverVentanaDashboard(month?: string): DashboardWindow {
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
    const monthValue = month.trim();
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
}
