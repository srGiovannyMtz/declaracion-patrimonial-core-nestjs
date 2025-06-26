import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { TitularBien } from './titularBien.schema';
import { Transmisor } from './transmisor.schema';
import { Tercero } from './tercero.schema';
import { FormaAdquisicion } from './formaAdquisicion.schema';
import { MotivoBaja } from './motivoBaja.schema';
import { TipoBien } from './tipoBien.schema';

@Schema()
class BienMueble {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: [TitularBien], default: [] })
  titular: TitularBien[];

  @Prop({ type: () => TipoBien, required: true })
  tipoBien: TipoBien;

  @Prop({ type: [Transmisor], default: [] })
  transmisor: Transmisor[];

  @Prop({ type: [Tercero], default: [] })
  tercero: Tercero[];

  @Prop({ required: true })
  descripcionGeneralBien: string;

  @Prop({ type: () => FormaAdquisicion, required: true })
  formaAdquisicion: FormaAdquisicion;

  @Prop({ enum: ['CRÉDITO', 'CONTADO', 'NO APLICA'], required: true })
  formaPago: string;

  @Prop({ type: () => Monto, required: true })
  valorAdquisicion: Monto;

  @Prop({ required: true })
  fechaAdquisicion: string;

  @Prop({ type: () => MotivoBaja })
  motivoBaja: MotivoBaja;
}

@Schema()
export class BienesMuebles extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [BienMueble], default: [] })
  bienMueble: BienMueble[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const BienesMueblesSchema = SchemaFactory.createForClass(BienesMuebles);
