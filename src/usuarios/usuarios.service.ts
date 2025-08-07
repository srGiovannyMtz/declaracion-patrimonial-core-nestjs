import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Usuario, UsuarioDocumento } from './schemas/usuario.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { CrearUsuarioDTO } from './dto/create-usuario.dto';

@Injectable()
export class UsuariosService {

  constructor(
    @InjectModel('usuarios') private readonly usuarioModel: Model<UsuarioDocumento>,
  ) { }

  async create(data: CrearUsuarioDTO) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password, salt);

    const nuevoUsuario = new this.usuarioModel({
      ...data,
      password: hashedPassword,
    });

    const usuarioGuardado = await nuevoUsuario.save();
    const userObj = usuarioGuardado.toObject() as any;
    delete userObj.password;
    return userObj;
  }

  async findByCorreo(correo: string): Promise<UsuarioDocumento | null> {
    return this.usuarioModel.findOne({ correo }).exec();
  }

  async findByCurp(curp: string): Promise<UsuarioDocumento | null> {
    return this.usuarioModel.findOne({ curp }).exec();
  }

  async findById(id: string) {
    return this.usuarioModel.findById(id).select('+roles +permissions').exec();
  }

  async findOneByNumEmpleado(num_empleado: string) {
    try {
      const usuario = await this.usuarioModel.findOne({ where: { num_empleado } });
      if (!usuario) { throw new NotFoundException(`usuario #${num_empleado} no encontrado`) }
      return usuario;
    } catch (error) {
      throw new HttpException({ status: HttpStatus.INTERNAL_SERVER_ERROR, error: `Ocurrió un error al encontrar el usuario con el id ${num_empleado}.` }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
