export type DependenciaReporte = {
  _id?: unknown;
  clave?: string;
  dependencia?: string;
  descripcion?: string;
};

export type UsuarioReporte = {
  _id?: unknown;
  num_empleado?: string;
  nombre?: string;
  dependencia?: string | DependenciaReporte | null;
  nombramiento?: string;
};

export type DeclaracionReporte = {
  _id: unknown;
  metadata?: {
    institucion?: string;
    tipo?: string;
  };
  usuario?: UsuarioReporte | null;
};

export type Reporte1Row = {
  numeroEmpleado: string;
  nombreCompleto: string;
  nombramiento: string;
  dependencia: string;
  tipoDeclaracion: string;
  folioInicial: string;
  linkTransparencia: string;
};

export type Reporte2Row = {
  numeroEmpleado: string;
  nombreCompleto: string;
  dependencia: string;
  nombramiento: string;
  tipoDeclaracion: string;
  total: number;
};
