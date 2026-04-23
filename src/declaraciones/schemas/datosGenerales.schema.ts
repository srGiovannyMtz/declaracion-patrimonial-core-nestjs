import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: false, _id: false})
export class Rfc {
  @Prop({ maxlength: 10, example: 'PEGP871229' })
  rfc: string;

  @Prop({ maxlength: 3, example: 'B55' })
  homoClave: string;
}

@Schema({ timestamps: false, _id: false})
export class CorreoElectronico {
  @Prop({ example: 'pedro.perez@dependencia.gob.mx' })
  institucional: string;

  @Prop({ example: 'pedro.perez@xmail.mx' })
  personal: string;
}

@Schema({ timestamps: false, _id: false})
export class Telefono {
  @Prop({example: '52-mx'})
  ladaTelCasa: string;

  @Prop({ example: '5556655555' })
  casa: string;

  @Prop({ example: '5555778833' })
  celularPersonal: string;
}

@Schema({ timestamps: false, _id: false})
export class SituacionPersonalEstadoCivil {
  @Prop({
    enum: ['SOL', 'CAS', 'DIV', 'VIU', 'CON', 'SCO'],
    example: 'CAS',
  })
  clave: string;

  @Prop({
    enum: ['SOLTERO (A)', 'CASADO (A)', 'DIVORCIADO (A)', 'VIUDO (A)', 'CONCUBINA/CONCUBINARIO/UNIÓN LIBRE', 'SOCIEDAD DE CONVIVENCIA'],
    example: 'CASADO (A)',
  })
  valor: string;
}

@Schema({ timestamps: false, _id: false})
export class RegimenMatrimonial {
  @Prop({
    enum: ['SOC', 'SBI', 'OTR'],
    example: 'SBI',
  })
  clave: string;

  @Prop({
    enum: [
      'Sociedad Conyugal',
      'Separación de Bienes',
      'Otro',
      'SOCIEDAD CONYUGAL',
      'SEPARACIÓN DE BIENES',
      'OTRO',
    ],
    example: 'Separación de Bienes',
  })
  valor: string;
}

@Schema({ timestamps: false, _id: false })
export class DatosGenerales {
  @Prop({ required: true, example: 'Pedro' })
  nombre: string;

  @Prop({ required: true, example: 'Perez' })
  primerApellido: string;

  @Prop({ example: 'García' })
  segundoApellido: string;

  @Prop({ maxlength: 18, example: 'BADD110313HCMLNS09' })
  curp: string;

  @Prop({ type: Rfc })
  rfc: Rfc;

  @Prop({ type: CorreoElectronico })
  correoElectronico: CorreoElectronico;

  @Prop({ type: Telefono })
  telefono: Telefono;

  @Prop({ type: SituacionPersonalEstadoCivil })
  situacionPersonalEstadoCivil: SituacionPersonalEstadoCivil;

  @Prop({ type: RegimenMatrimonial })
  regimenMatrimonial: RegimenMatrimonial;

  @Prop({ maxlength: 2, example: 'MX' })
  paisNacimiento: string;

  @Prop({ maxlength: 2, example: 'MX' })
  nacionalidad: string;

  @Prop({ example: 'Observaciones' })
  aclaracionesObservaciones: string;
}

export const RfcSchema = SchemaFactory.createForClass(Rfc);
export const CorreoElectronicoSchema = SchemaFactory.createForClass(CorreoElectronico);
export const TelefonoSchema = SchemaFactory.createForClass(Telefono);
export const SituacionPersonalEstadoCivilSchema = SchemaFactory.createForClass(SituacionPersonalEstadoCivil);
export const RegimenMatrimonialSchema = SchemaFactory.createForClass(RegimenMatrimonial);
export const DatosGeneralesSchema = SchemaFactory.createForClass(DatosGenerales);