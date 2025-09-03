import { IsString, MinLength, MaxLength, Matches } from "class-validator";

export class CambiarPasswordDto {
  @IsString()
  @MinLength(8)
  @MaxLength(20)
  currentPassword: string;

  @IsString()
  @MinLength(8)
  @MaxLength(20)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'La nueva contraseña debe contener mayúsculas, minúsculas y números',
  })
  newPassword: string;
}
