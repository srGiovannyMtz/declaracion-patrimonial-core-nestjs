import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DomicilioMexico } from './domicilioMexico.schema';
import { DomicilioExtranjero } from './domicilioExtranjero.schema';
import { EntidadFederativa } from './entidadFederativa.schema';
import { TipoInmueble } from './tipoInmueble.schema';
import { TipoVehiculo } from './tipoVehiculo.schema';
import { Vehiculos } from './vehiculos.schema';

@Schema()
class Inmueble {
  @Prop({ type: () => TipoInmueble, required: true })
  tipoInmueble: TipoInmueble;

  @Prop({ type: () => DomicilioMexico })
  domicilioMexico: DomicilioMexico;

  @Prop({ type: () => DomicilioExtranjero })
  domicilioExtranjero: DomicilioExtranjero;
}

@Schema()
class TipoBien {
  @Prop({ type: () => Inmueble })
  inmueble: Inmueble;

  @Prop({ type: () => Vehiculo })
  vehiculo: Vehiculos;
}


@Schema()
class LugarRegistro {
  @Prop({ maxlength: 2, required: true })
  pais: string;

  @Prop({ type: () => EntidadFederativa, required: true })
  entidadFederativa: EntidadFederativa;
}

@Schema()
class Vehiculo {
  @Prop({ type: () => TipoVehiculo, required: true })
  tipo: TipoVehiculo;

  @Prop({ required: true })
  marca: string;

  @Prop({ required: true })
  modelo: string;

  @Prop({ required: true })
  anio: number;

  @Prop({ required: true })
  numeroSerieRegistro: string;

  @Prop({ type: () => LugarRegistro, required: true })
  lugarRegistro: LugarRegistro;
}

@Schema()
class DuenoTitular {
  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoDuenoTitular: string;

  @Prop({ required: true })
  nombreTitular: string;

  @Prop({ required: true })
  rfc: string;

  @Prop({ required: true })
  relacionConTitular: string;
}

@Schema()
class PrestamoItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: () => TipoBien, required: true })
  tipoBien: TipoBien;

  @Prop({ type: () => DuenoTitular, required: true })
  duenoTitular: DuenoTitular;
}

@Schema()
export class PrestamoComodato extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [PrestamoItem], default: [] })
  prestamo: PrestamoItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const PrestamoComodatoSchema = SchemaFactory.createForClass(PrestamoComodato);
