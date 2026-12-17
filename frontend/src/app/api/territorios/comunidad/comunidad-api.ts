import { Service } from '@angular/core';
import { BaseCrud } from '../../base-crud';
import { Comunidad } from './comunidad.model';

@Service()
export class ComunidadApi extends BaseCrud<Comunidad> {
  constructor() {
    super('comunidades');
  }
}
