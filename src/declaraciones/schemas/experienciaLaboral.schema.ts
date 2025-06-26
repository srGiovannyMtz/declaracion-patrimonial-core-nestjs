import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { AmbitoSector } from './ambitoSector.schema';
import { Sector } from './sector.schema';

@Schema()
class ExperienciaPublica {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: () => AmbitoSector, required: true })
  ambitoSector: AmbitoSector;

  @Prop({ enum: ['FEDERAL', 'ESTATAL', 'MUNICIPAL_ALCALDIA'], required: true })
  nivelOrdenGobierno: string;

  @Prop({ enum: ['EJECUTIVO', 'LEGISLATIVO', 'JUDICIAL', 'ORGANO_AUTONOMO'], required: true })
  ambitoPublico: string;

  @Prop({ required: true })
  nombreEntePublico: string;

  @Prop({ required: true })
  areaAdscripcion: string;

  @Prop({ required: true })
  empleoCargoComision: string;

  @Prop({ required: true })
  funcionPrincipal: string;

  @Prop({ type: String, required: true })
  fechaIngreso: string;

  @Prop({ type: String, required: true })
  fechaEgreso: string;

  @Prop({ enum: ['MX', 'EX'], required: true })
  ubicacion: string;
}

@Schema()
class ExperienciaPrivada {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: () => AmbitoSector, required: true })
  ambitoSector: AmbitoSector;

  @Prop({ required: true })
  nombreEmpresaSociedadAsociacion: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfc: string;

  @Prop({ required: true })
  area: string;

  @Prop({ required: true })
  puesto: string;

  @Prop({ type: () => Sector, required: true })
  sector: Sector;

  @Prop({ type: String, required: true })
  fechaIngreso: string;

  @Prop({ type: String, required: true })
  fechaEgreso: string;

  @Prop({ enum: ['MX', 'EX'], required: true })
  ubicacion: string;
}

@Schema()
class ExperienciaItem {
  @Prop({ type: () => ExperienciaPublica })
  experienciaPublica?: ExperienciaPublica;

  @Prop({ type: () => ExperienciaPrivada })
  experienciaPrivada?: ExperienciaPrivada;
}

@Schema()
export class ExperienciaLaboral extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [ExperienciaItem], default: [] })
  experiencia: ExperienciaItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const ExperienciaLaboralSchema = SchemaFactory.createForClass(ExperienciaLaboral);
