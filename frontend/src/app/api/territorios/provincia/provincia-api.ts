import { httpResource } from '@angular/common/http';
import { Service } from '@angular/core';
import { URL_API } from '../../api';
import { BaseCrud } from '../../base-crud';
import { Provincia } from './provincia.model';

@Service()
export class ProvinciaApi extends BaseCrud<Provincia> {
  constructor() {
    super('provincias');
  }

  listarDeComunidad(id: () => number | undefined) {
    return httpResource<Provincia[]>(() => {
      const valor = id();
      if (valor === undefined) {
        return undefined;
      }
      return `${URL_API}/comunidades/${valor}/provincias`;
    });
  }
}
