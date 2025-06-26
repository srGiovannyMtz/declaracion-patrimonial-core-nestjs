import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty } from "class-validator";
import { Types } from "mongoose";

export class UpdateDeclaracioneDto {
    @ApiProperty({ example: '61247816278412',})
    @IsNotEmpty()
    readonly id_declaracion: Types.ObjectId

    @ApiProperty({ example: '61247816278412',})
    @IsNotEmpty()
    readonly id_usuario: string
  
    @ApiProperty({ example: 'datosGenerales' })
    @IsNotEmpty()
    readonly nombre_categoria: string

    @ApiProperty({ example: 'situacionPatrimonial' })
    @IsNotEmpty()
    readonly nombre_seccion: string

    @ApiProperty({ example: {propiedad: 'nombre', valor: 'Saúl'} })
    @IsNotEmpty()
    readonly respuestas_categoria: Record<string, any>
}