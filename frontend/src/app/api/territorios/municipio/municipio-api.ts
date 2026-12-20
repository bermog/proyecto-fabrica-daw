import { httpResource } from '@angular/common/http';
import { Service, Signal } from '@angular/core';
import { API_URL, PAGE_SIZE, PAGE_SIZE_LISTADO, ApiResponse } from '../../api';
import { BaseCrud } from '../../base-crud';
import { Municipio } from './municipio.model';

@Service()
export class MunicipioApi extends BaseCrud<Municipio> {
  constructor() {
    super('municipios');
  }

  protected override toRequest({ codigo, nombre, provincia }: Municipio) {
    return { codigo, nombre, provinciaId: provincia.id };
  }

  // Pide una página de un solo municipio: del total de la comunidad solo interesa `pagination.totalElements`.
  listByComunidad(id: () => number | undefined) {
    return httpResource<ApiResponse<Municipio[]>>(() => {
      const currentId = id();
      if (currentId === undefined) {
        return undefined;
      }
      return `${API_URL}/comunidades/${currentId}/municipios?page=0&size=1`;
    });
  }

  // Todos los municipios, de la página `pagina` (la primera es la 0). Son unos 8.100, así que van por páginas.
  listPage(pagina: Signal<number>) {
    return httpResource<ApiResponse<Municipio[]>>(() => `${API_URL}/municipios?page=${pagina()}&size=${PAGE_SIZE_LISTADO}`);
  }

  listByProvincia(id: () => number | undefined, pagina: Signal<number>) {
    return httpResource<ApiResponse<Municipio[]>>(() => {
      const currentId = id();
      if (currentId === undefined) {
        return undefined;
      }
      return `${API_URL}/provincias/${currentId}/municipios?page=${pagina()}&size=${PAGE_SIZE}`;
    });
  }
}
