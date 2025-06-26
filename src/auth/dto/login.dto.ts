import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDTO {
  @IsEmail()
  correo: string;

  @IsNotEmpty()
  password: string;
}