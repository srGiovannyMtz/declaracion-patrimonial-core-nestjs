export const MEDIA_ASSOCIATED_MODELS = {
  DECLARACION: 'Declaracion',
  USUARIO: 'Usuario',
  PROYECTO: 'Proyecto',
  GENERAL: 'General',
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
] as const;

export type MediaAssociatedModel =
  (typeof MEDIA_ASSOCIATED_MODEL_VALUES)[number];

export const INGRESOS_ASSOCIATED_MODELS = [
  MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
] as const;

const ASSOCIATED_MODEL_ALIASES: Record<string, MediaAssociatedModel> = {
  declaracion: MEDIA_ASSOCIATED_MODELS.DECLARACION,
  usuario: MEDIA_ASSOCIATED_MODELS.USUARIO,
  proyecto: MEDIA_ASSOCIATED_MODELS.PROYECTO,
  general: MEDIA_ASSOCIATED_MODELS.GENERAL,
  'hoja de percepcion': MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  'hoja percepcion': MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
  'hoja de declaracion': MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
  'hoja declaracion': MEDIA_ASSOCIATED_MODELS.HOJA_DECLARACION,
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

  return ASSOCIATED_MODEL_ALIASES[normalizedValue];
};
