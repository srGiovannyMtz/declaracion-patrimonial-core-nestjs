import { Test, TestingModule } from '@nestjs/testing';
import { DeclaracionesController } from './declaraciones.controller';
import { DeclaracionesService } from './declaraciones.service';

describe('DeclaracionesController', () => {
  let controller: DeclaracionesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeclaracionesController],
      providers: [DeclaracionesService],
    }).compile();

    controller = module.get<DeclaracionesController>(DeclaracionesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
