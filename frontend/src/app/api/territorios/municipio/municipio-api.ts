import { httpResource } from '@angular/common/http';
import { Service, Signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Pagina, TAMANO_PAGINA, URL_API } from '../../api';
import { BaseCrud } from '../../base-crud';
import { Municipio } from './municipio.model';

@Service()
export class MunicipioApi extends BaseCrud<Municipio> {
  constructor() {
    super('municipios');
  }

  // Pide una página de un solo municipio y se queda con el total que informa la API.
  contarDeProvincia(id: number | undefined): Observable<number> {
    return this.http
      .get<Pagina<Municipio>>(`${URL_API}/provincias/${id}/municipios?page=0&size=1`)
      .pipe(map((pagina) => pagina.page.totalElements));
  }

  listarDeProvincia(id: () => number | undefined, pagina: Signal<number>) {
    return httpResource<Pagina<Municipio>>(() => {
      const valor = id();
      if (valor === undefined) {
        return undefined;
      }
      return `${URL_API}/provincias/${valor}/municipios?page=${pagina()}&size=${TAMANO_PAGINA}`;
    });
  }
}
