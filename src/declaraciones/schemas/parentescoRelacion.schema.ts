import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class ParentescoRelacion {
    @Prop({
        enum: [
            'ABU', 'BISA', 'BISN', 'CONB', 'CONC', 'CONY', 'CUN', 'HER', 'HIJ', 'MAD', 'PAD', 'PRI',
            'SOB', 'SUE', 'TATA', 'TATN', 'TIOA', 'NIE', 'NIN', 'AHI', 'NUE', 'YER', 'OTRO'
        ], required: true
    }) clave: string;

    @Prop({ required: true }) valor: string;
}