import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class GenerarPasswordDto {
    @IsOptional()
    @IsString()
    @MinLength(8)
    @MaxLength(20)
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
        message: 'El password debe contener mayúsculas, minúsculas y números'
    })
    password?: string;

    @IsOptional()
    @IsBoolean()
    generarResponsiva?: boolean = true;
}