export const declaracionConfiguracion = {
  NOMBRE_INSTINTUCION: 'AYUNTAMIENTO DE TLAJOMULCO DE ZUÑIGA',
};

export const DECLARACION_TIPOS = {
  INICIAL: 'INICIAL',
  MODIFICACION: 'MODIFICACION',
  CONCLUSION: 'CONCLUSION',
};

export const DECLARACION_FORMATOS = {
  SIMPLIFICADA: 'SIMPLIFICADA',
  COMPLETA: 'COMPLETA',
};

export const DECLARACION_CATEGORIAS_BASE = {
  SIMPLIFICADA: [
    'datosGenerales',
    'domicilioDeclarante',
    'datosCurricularesDeclarante',
    'datosEmpleoCargoComision',
    'experienciaLaboral',
    'ingresos',
    'actividadAnualAnterior',
  ],
  COMPLETA: [
    'datosGenerales',
    'domicilioDeclarante',
    'datosCurricularesDeclarante',
    'datosEmpleoCargoComision',
    'experienciaLaboral',
    'datosPareja',
    'datosDependienteEconomico',
    'ingresos',
    'actividadAnualAnterior',
    'bienesInmuebles',
    'vehiculos',
    'bienesMuebles',
    'inversiones',
    'adeudos',
    'prestamoComodato',
    'participacion',
    'participacionTomaDecisiones',
    'apoyos',
    'representaciones',
    'clientesPrincipales',
    'beneficiosPrivados',
    'fideicomisos',
  ],
};

export const DECLARACION_CATEGORIAS_EXCLUIR_POR_TIPO: Record<string, string[]> = {
  MODIFICACION: ['actividadAnualAnterior'],
};

export const DECLARACION_CATEGORIA_ALIAS: Record<string, string> = {
  prestamoOComodato: 'prestamoComodato',
  prestamosComodatos: 'prestamoComodato',
  representacion: 'representaciones',
};
