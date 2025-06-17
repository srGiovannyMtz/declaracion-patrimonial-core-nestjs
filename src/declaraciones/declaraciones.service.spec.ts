import { Test, TestingModule } from '@nestjs/testing';
import { DeclaracionesService } from './declaraciones.service';

describe('DeclaracionesService', () => {
  let service: DeclaracionesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeclaracionesService],
    }).compile();

    service = module.get<DeclaracionesService>(DeclaracionesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
