import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNotEmpty } from "class-validator";
import { Types } from "mongoose";
import { TIPO_DECLARACION_ENUM } from "src/_utils/enum/tipoDeclaracion.enum";

export class CreateDeclaracioneDto {
    @ApiProperty({ example: '659c73634053ddaa9190d446',})
    @IsNotEmpty()
    @IsMongoId({ message: 'El id del usuario debe ser un ObjectId válido.' })
    readonly id_usuario: Types.ObjectId; 
  
    @ApiProperty({ example: 'INICIAL' })
    @IsNotEmpty()
    @IsEnum(TIPO_DECLARACION_ENUM, { message: 'El tipo de declaración debe ser uno de: INICIAL, MODIFICACIÓN o CONCLUSIÓN' })
    readonly tipo_declaracion: TIPO_DECLARACION_ENUM; 

    @ApiProperty({ example: false })
    @IsNotEmpty()
    readonly reutilizar_respuesta: boolean;

    @ApiProperty({ example: 2023 })
    @IsNotEmpty()
    readonly year: number;
}