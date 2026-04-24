import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DarDeBajaDeclaracionDto {
  @ApiProperty({ description: 'Motivo de la baja de la declaración', minLength: 10 })
  @IsNotEmpty({ message: 'El motivo es obligatorio' })
  @IsString()
  @MinLength(10, { message: 'El motivo debe tener al menos 10 caracteres' })
  motivo: string;
}
