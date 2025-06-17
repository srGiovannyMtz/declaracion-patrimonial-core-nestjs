import { Injectable } from '@nestjs/common';
import { CreateDeclaracioneDto } from './dto/create-declaracione.dto';
import { UpdateDeclaracioneDto } from './dto/update-declaracione.dto';

@Injectable()
export class DeclaracionesService {
  create(createDeclaracioneDto: CreateDeclaracioneDto) {
    return 'This action adds a new declaracione';
  }

  findAll() {
    return `This action returns all declaraciones`;
  }

  findOne(id: number) {
    return `This action returns a #${id} declaracione`;
  }

  update(id: number, updateDeclaracioneDto: UpdateDeclaracioneDto) {
    return `This action updates a #${id} declaracione`;
  }

  remove(id: number) {
    return `This action removes a #${id} declaracione`;
  }
}
