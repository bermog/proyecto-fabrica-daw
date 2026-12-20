import { Component, computed, inject, signal } from '@angular/core';
import { PAGE_SIZE_LISTADO } from '../../../../api/api';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Paginador } from '../../../../shared/ui/componentes/paginador/paginador';
import { filasMinimasDe, totalPaginado } from '../../../../shared/ui/componentes/paginador/paginacion';
import { Orden } from '../../../../shared/ui/componentes/tabla/orden';
import { FuenteFilas, Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { MunicipioDialogoService } from '../../dialogos/municipio/municipio-dialogo-service';

export type MunicipioFila = Municipio & { nombreProvincia: string; nombreComunidad: string };

@Component({
  imports: [Tabla, Columna, Boton, Paginador],
  templateUrl: './municipio-listado.html',
})
export class MunicipioListado {
  private readonly municipioDialogoService = inject(MunicipioDialogoService);

  protected readonly pagina = signal(0);
  protected readonly tamanoPagina = PAGE_SIZE_LISTADO;
  protected readonly municipios = inject(MunicipioApi).listPage(this.pagina);
  protected readonly total = totalPaginado(this.municipios, this.pagina);
  protected readonly filasMinimas = filasMinimasDe(this.total, this.tamanoPagina);

  // Preparado para ordenar: la tabla emite el orden y la página lo guarda. Todavía no se manda a la API
  // (`sort` de GET /api/municipios no existe), así que no se usa en la petición.
  protected readonly orden = signal<Orden | null>(null);

  private readonly filasCompletas = computed<MunicipioFila[]>(() => {
    if (!this.municipios.hasValue()) {
      return [];
    }
    return this.municipios.value().data.map((m) => ({
      ...m,
      nombreProvincia: m.provincia.nombre,
      nombreComunidad: m.provincia.comunidad.nombre,
    }));
  });

  protected readonly filas: FuenteFilas<MunicipioFila> = {
    hasValue: () => this.municipios.hasValue(),
    value: () => ({ data: this.filasCompletas() }),
    error: () => this.municipios.error(),
  };

  protected abrirMunicipio(municipio?: Municipio): void {
    this.municipioDialogoService.abrir({ municipio }).subscribe(() => this.municipios.reload());
  }
}
