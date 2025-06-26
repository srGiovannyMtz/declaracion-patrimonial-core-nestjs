import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DomicilioMexico } from './domicilioMexico.schema';
import { DomicilioExtranjero } from './domicilioExtranjero.schema';
import { Monto } from './monto.schema';
import { TipoInmueble } from './tipoInmueble.schema';
import { TitularBien } from './titularBien.schema';
import { Superficie } from './superficie.schema';
import { Tercero } from './tercero.schema';
import { Transmisor } from './transmisor.schema';
import { FormaAdquisicion } from './formaAdquisicion.schema';
import { MotivoBaja } from './motivoBaja.schema';

@Schema()
class BienInmueble {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: () => TipoInmueble, required: true })
  tipoInmueble: TipoInmueble;

  @Prop({ type: [TitularBien], default: [] })
  titular: TitularBien[];

  @Prop({ required: true, min: 0, max: 100 })
  porcentajePropiedad: number;

  @Prop({ type: () => Superficie })
  superficieTerreno: Superficie;

  @Prop({ type: () => Superficie })
  superficieConstruccion: Superficie;

  @Prop({ type: [Tercero], default: [] })
  tercero: Tercero[];

  @Prop({ type: [Transmisor], default: [] })
  transmisor: Transmisor[];

  @Prop({ type: () => FormaAdquisicion, required: true })
  formaAdquisicion: FormaAdquisicion;

  @Prop({ enum: ['CRÉDITO', 'CONTADO', 'NO APLICA'], required: true })
  formaPago: string;

  @Prop({ type: () => Monto, required: true })
  valorAdquisicion: Monto;

  @Prop({ required: true })
  fechaAdquisicion: string;

  @Prop()
  datoIdentificacion: string;

  @Prop({ enum: ['ESCRITURA PÚBLICA', 'SENTENCIA', 'CONTRATO'] })
  valorConformeA: string;

  @Prop({ type: () => DomicilioMexico })
  domicilioMexico: DomicilioMexico;

  @Prop({ type: () => DomicilioExtranjero })
  domicilioExtranjero: DomicilioExtranjero;

  @Prop({ type: () => MotivoBaja })
  motivoBaja: MotivoBaja;
}

@Schema()
export class BienesInmuebles extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [BienInmueble], default: [] })
  bienInmueble: BienInmueble[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const BienesInmueblesSchema = SchemaFactory.createForClass(BienesInmuebles);
