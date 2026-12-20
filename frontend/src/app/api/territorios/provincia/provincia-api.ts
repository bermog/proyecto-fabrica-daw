import { httpResource } from '@angular/common/http';
import { Service } from '@angular/core';
import { API_URL, ApiResponse } from '../../api';
import { BaseCrud } from '../../base-crud';
import { Provincia } from './provincia.model';

@Service()
export class ProvinciaApi extends BaseCrud<Provincia> {
  constructor() {
    super('provincias');
  }

  protected override toRequest({ codigo, nombre, comunidad }: Provincia) {
    return { codigo, nombre, comunidadId: comunidad.id };
  }

  listByComunidad(id: () => number | undefined) {
    return httpResource<ApiResponse<Provincia[]>>(() => {
      const currentId = id();
      if (currentId === undefined) {
        return undefined;
      }
      return `${API_URL}/comunidades/${currentId}/provincias`;
    });
  }
}
