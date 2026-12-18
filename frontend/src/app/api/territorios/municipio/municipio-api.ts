import { httpResource } from '@angular/common/http';
import { Service, Signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_URL, PAGE_SIZE, PAGE_SIZE_LISTADO, Pagina } from '../../api';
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

  // Pide una página de un solo municipio y se queda con el total que informa la API.
  countByProvincia(id: number | undefined): Observable<number> {
    return this.http
      .get<Pagina<Municipio>>(`${API_URL}/provincias/${id}/municipios?page=0&size=1`)
      .pipe(map((pagina) => pagina.page.totalElements));
  }

  // Todos los municipios, de la página `pagina` (la primera es la 0). Son unos 8.100, así que van por páginas.
  listPage(pagina: Signal<number>) {
    return httpResource<Pagina<Municipio>>(() => `${API_URL}/municipios?page=${pagina()}&size=${PAGE_SIZE_LISTADO}`);
  }

  listByProvincia(id: () => number | undefined, pagina: Signal<number>) {
    return httpResource<Pagina<Municipio>>(() => {
      const currentId = id();
      if (currentId === undefined) {
        return undefined;
      }
      return `${API_URL}/provincias/${currentId}/municipios?page=${pagina()}&size=${PAGE_SIZE}`;
    });
  }
}
