import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CrearUsuarioDTO } from './dto/create-usuario.dto';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) { }

  @Post('crear-usuarios')
  create(@Body() createUsuarioDto: CrearUsuarioDTO) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Get(':id')
  findOneById(@Param('id') id: string) {
    return this.usuariosService.findOneByNumEmpleado(id);
  }

}
