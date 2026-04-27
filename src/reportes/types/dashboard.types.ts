export type DashboardChartRowBase = {
  inicial: number;
  modificacion: number;
  conclusion: number;
};

export type DashboardChartMonthRow = DashboardChartRowBase & {
  month: string;
};

export type DashboardChartDayRow = DashboardChartRowBase & {
  day: string;
};

export type DashboardChartRow = DashboardChartMonthRow | DashboardChartDayRow;

export type DashboardStatusRow = {
  name: 'ABIERTA' | 'CONCLUIDA' | 'OMISO';
  value: number;
};

export type DashboardPieRow = {
  name: 'Completadas' | 'Abiertas' | 'Omisas';
  value: number;
};

export type DashboardActivityStatus = 'success' | 'error' | 'warning' | 'info';

export type DashboardActivityRow = {
  id: string;
  user: string;
  action: string;
  time: string;
  status: DashboardActivityStatus;
};

export type DashboardRendimientoRow = {
  label: string;
  value: string;
  target: string;
  progress: number;
};

export type DashboardResponse = {
  chartData: DashboardChartRow[];
  pieData: DashboardPieRow[];
  statusData: DashboardStatusRow[];
  recentActivities: DashboardActivityRow[];
  rendimientoData: DashboardRendimientoRow[];
  generatedAt: string;
};

export type DashboardChartGranularity = 'month' | 'day';

export type DashboardChartBucket = {
  key: string;
  label: string;
};

export type DashboardWindow = {
  fechaInicio: Date;
  fechaFin: Date;
  chartGranularity: DashboardChartGranularity;
  chartBuckets: DashboardChartBucket[];
};

export type ConteoPeriodoTipoAgg = {
  _id: {
    bucketKey: string;
    tipo: string;
  };
  total: number;
};

export type ConteoEstatusAgg = {
  _id: string;
  total: number;
};

export type PromedioResolucionAgg = {
  _id: null;
  avgDias: number;
};

export type CompletitudAgg = {
  _id: null;
  total: number;
  concluidas: number;
};

export type AuditoriaActividad = {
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
