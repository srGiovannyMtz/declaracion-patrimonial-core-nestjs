import { IsString, MaxLength, MinLength } from 'class-validator';

export class ValidarPasswordDto {
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;
}
