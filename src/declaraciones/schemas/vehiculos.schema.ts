import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { EntidadFederativa } from './entidadFederativa.schema';
import { TipoVehiculo } from './tipoVehiculo.schema';
import { TitularBien } from './titularBien.schema';
import { Transmisor } from './transmisor.schema';
import { Tercero } from './tercero.schema';
import { FormaAdquisicion } from './formaAdquisicion.schema';
import { MotivoBaja } from './motivoBaja.schema';

@Schema()
class LugarRegistro {
  @Prop({ maxlength: 2, required: true })
  pais: string;

  @Prop({ type: () => EntidadFederativa, required: true })
  entidadFederativa: EntidadFederativa;
}

@Schema()
class Vehiculo {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: () => TipoVehiculo, required: true })
  tipoVehiculo: TipoVehiculo;

  @Prop({ type: [TitularBien], default: [] })
  titular: TitularBien[];

  @Prop({ type: [Transmisor], default: [] })
  transmisor: Transmisor[];

  @Prop({ required: true })
  marca: string;

  @Prop({ required: true })
  modelo: string;

  @Prop({ required: true })
  anio: number;

  @Prop({ required: true })
  numeroSerieRegistro: string;

  @Prop({ type: [Tercero], default: [] })
  tercero: Tercero[];

  @Prop({ type: () => LugarRegistro, required: true })
  lugarRegistro: LugarRegistro;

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
export class Vehiculos extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [Vehiculo], default: [] })
  vehiculo: Vehiculo[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const VehiculosSchema = SchemaFactory.createForClass(Vehiculos);
