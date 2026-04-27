export const MEDIA_ASSOCIATED_MODELS = {
  DECLARACION: 'Declaracion',
  USUARIO: 'Usuario',
  PROYECTO: 'Proyecto',
  GENERAL: 'General',
  /** Clave estable guardada en BD (asociada a `associatedId` = id de declaración) */
  HOJA_PERCEPCION: 'HOJA_PERCEPCION',
  HOJA_DECLARACION: 'HOJA_DECLARACION',
} as const;

/** Valores legados ya persistidos antes de usar claves estables */
export const MEDIA_ASSOCIATED_MODEL_LEGACY = {
  HOJA_PERCEPCION: 'Hoja de percepción',
  HOJA_DECLARACION: 'Hoja de declaración',
} as const;

export const MEDIA_ASSOCIATED_MODEL_VALUES = [
  MEDIA_ASSOCIATED_MODELS.DECLARACION,
  MEDIA_ASSOCIATED_MODELS.USUARIO,
  MEDIA_ASSOCIATED_MODELS.PROYECTO,
  MEDIA_ASSOCIATED_MODELS.GENERAL,
  MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
  MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_PERCEPCION,
  MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_DECLARACION,
] as const;

export type MediaAssociatedModel =
  (typeof MEDIA_ASSOCIATED_MODEL_VALUES)[number];

/** Modelos de archivos de ingresos: claves actuales + etiquetas antiguas (consultas) */
export const INGRESOS_ASSOCIATED_MODELS = [
  MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
  MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_PERCEPCION,
  MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_DECLARACION,
] as const;

export function isAssociatedModelHojaPercepcion(model: string): boolean {
  return (
    model === MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION ||
    model === MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_PERCEPCION
  );
}

export function isAssociatedModelHojaDeclaracion(model: string): boolean {
  return (
    model === MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION ||
    model === MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_DECLARACION
  );
}

const ASSOCIATED_MODEL_ALIASES: Record<string, MediaAssociatedModel> = {
  declaracion: MEDIA_ASSOCIATED_MODELS.DECLARACION,
  usuario: MEDIA_ASSOCIATED_MODELS.USUARIO,
  proyecto: MEDIA_ASSOCIATED_MODELS.PROYECTO,
  general: MEDIA_ASSOCIATED_MODELS.GENERAL,
  'hoja de percepcion': MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  'hoja percepcion': MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  hoja_percepcion: MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  'hoja de declaracion': MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
  'hoja declaracion': MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
  hoja_declaracion: MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
};

const normalizeAssociatedModel = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');

export const toCanonicalAssociatedModel = (
  value?: string,
): MediaAssociatedModel | undefined => {
  if (!value) {
    return undefined;
  }

  const normalizedValue = normalizeAssociatedModel(value);

  const fromAliases = ASSOCIATED_MODEL_ALIASES[normalizedValue];
  if (fromAliases) {
    return fromAliases;
  }

  if (
    value === MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION ||
    value === MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION ||
    value === MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_PERCEPCION ||
    value === MEDIA_ASSOCIATED_MODEL_LEGACY.HOJA_DECLARACION
  ) {
    return value as MediaAssociatedModel;
  }

  return undefined;
};
