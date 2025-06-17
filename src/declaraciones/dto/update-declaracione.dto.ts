import { PartialType } from '@nestjs/mapped-types';
import { CreateDeclaracioneDto } from './create-declaracione.dto';

export class UpdateDeclaracioneDto extends PartialType(CreateDeclaracioneDto) {}
