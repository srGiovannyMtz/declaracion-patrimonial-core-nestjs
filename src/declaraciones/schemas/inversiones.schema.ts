import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { TitularBien } from './titularBien.schema';
import { Tercero } from './tercero.schema';

@Schema({ _id: false })
class TipoInversion {
  @Prop({
    enum: ['BANC', 'FINV', 'ORPM', 'POMM', 'SEGR', 'VBUR', 'AFOT'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}

@Schema({ _id: false })
class SubTipoInversion {
  @Prop({
    enum: [
      'CNOM','CAHO','CCHE','CMAS','CEJE','DPLA','SOIN','IFEX','ACCI','CSAH','CENT',
      'DIVS','MONN','ONZT','CRIP','SSIN','SEGI','SEGV','ADER','ABAN','BGUB','PCOM',
      'AFOR','FIDE','CTES','PFTE'
    ],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}

@Schema({ _id: false })
class LocalizacionInversion {
  @Prop({ maxlength: 2, required: true })
  pais: string;

  @Prop({ required: true })
  institucionRazonSocial: string;

  @Prop()
  rfc: string;
}

@Schema({ _id: false })
class Inversion {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: () => TipoInversion, required: true })
  tipoInversion: TipoInversion;

  @Prop({ type: () => SubTipoInversion, required: true })
  subTipoInversion: SubTipoInversion;

  @Prop({ type: [TitularBien], default: [] })
  titular: TitularBien[];

  @Prop({ type: [Tercero], default: [] })
  tercero: Tercero[];

  @Prop({ required: true })
  numeroCuentaContrato: string;

  @Prop({ type: () => LocalizacionInversion, required: true })
  localizacionInversion: LocalizacionInversion;

  @Prop({ type: () => Monto, required: false })
  saldoSituacionActual: Monto;

  @Prop({ type: () => Monto, required: false })
  saldoDiciembreAnterior: Monto;

  @Prop({ type: () => Monto, required: false })
  saldoFechaConclusion: Monto;

  @Prop({ min: -100, max: 100, required: false })
  porcentajeIncrementoDecremento: number;
}

@Schema({ _id: false })
export class InversionesCuentasValores extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [Inversion], default: [] })
  inversion: Inversion[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const InversionesCuentasValoresSchema = SchemaFactory.createForClass(InversionesCuentasValores);
