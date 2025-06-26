import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { TIPO_DECLARACION_ENUM } from 'src/_utils/enum/tipoDeclaracion.enum';

@Schema({ timestamps: false, _id: false })
export class Metadata {
    @Prop({ required: false })
    actualizacion: string;

    @Prop({ required: true })
    institucion: string;

    @Prop({ required: true, enum: TIPO_DECLARACION_ENUM })
    tipo: string;

    @Prop({ required: true })
    declaracionCompleta: boolean;

    @Prop({ default: false })
    actualizacionConflictoInteres: boolean;
}

export const MetadataSchema = SchemaFactory.createForClass(Metadata);