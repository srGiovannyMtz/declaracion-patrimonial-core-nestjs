import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDTO {
  @IsNotEmpty()
  curp: string;

  @IsNotEmpty()
  password: string;
}