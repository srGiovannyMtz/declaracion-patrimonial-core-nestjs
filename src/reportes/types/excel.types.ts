export type UsuarioReporte = {
  _id?: unknown;
  num_empleado?: string;
  nombre?: string;
  dependencia?: string;
  nombramiento?: string;
};

export type DeclaracionReporte = {
  _id: unknown;
  metadata?: {
    tipo?: string;
  };
  usuario?: UsuarioReporte | null;
};

export type Reporte1Row = {
  numeroEmpleado: string;
  nombreCompleto: string;
  tipoDeclaracion: string;
  folioInicial: string;
};

export type Reporte2Row = {
  numeroEmpleado: string;
  nombreCompleto: string;
  dependencia: string;
  nombramiento: string;
  tipoDeclaracion: string;
  total: number;
};
