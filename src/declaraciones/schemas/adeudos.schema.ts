import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { TitularBien } from './titularBien.schema';
import { Tercero } from './tercero.schema';

@Schema({ _id: false })
class TipoAdeudo {
  @Prop({
    enum: ['CHIP', 'CAUT', 'CPER', 'TCRN', 'TCRD', 'PRPE', 'OTRO'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}

@Schema({ _id: false })
class OtorganteCredito {
  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ required: false })
  nombreInstitucion: string;

  @Prop({ required: true })
  rfc: string;
}

@Schema({ _id: false })
class LocalizacionAdeudo {
  @Prop({ maxlength: 2, required: true })
  pais: string;
}

@Schema({ _id: false })
class Adeudo {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: [TitularBien], default: [] })
  titular: TitularBien[];

  @Prop({ type: () => TipoAdeudo, required: true })
  tipoAdeudo: TipoAdeudo;

  @Prop({ required: true })
  numeroCuentaContrato: string;

  @Prop({ required: true })
  fechaAdquisicion: string;

  @Prop({ type: () => Monto, required: true })
  montoOriginal: Monto;

  @Prop({ type: () => Monto, required: false })
  saldoInsolutoSituacionActual: Monto;

  @Prop({ type: () => Monto, required: true })
  saldoInsolutoDiciembreAnterior: Monto;

  @Prop({ type: () => Monto, required: false })
  saldoInsolutoFechaConclusion: Monto;

  @Prop({ min: -100, max: 100, required: false })
  porcentajeIncrementoDecremento: number;

  @Prop({ type: [Tercero], default: [] })
  tercero: Tercero[];

  @Prop({ type: () => OtorganteCredito, required: true })
  otorganteCredito: OtorganteCredito;

  @Prop({ type: () => LocalizacionAdeudo, required: true })
  localizacionAdeudo: LocalizacionAdeudo;
}

@Schema({ _id: false })
export class AdeudosPasivos extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [Adeudo], default: [] })
  adeudo: Adeudo[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const AdeudosPasivosSchema = SchemaFactory.createForClass(AdeudosPasivos);
