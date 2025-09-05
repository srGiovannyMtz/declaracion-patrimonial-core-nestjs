import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty } from 'class-validator';

export class SendMailDto {
    @ApiProperty()
    @IsNotEmpty()
    email: string
} 