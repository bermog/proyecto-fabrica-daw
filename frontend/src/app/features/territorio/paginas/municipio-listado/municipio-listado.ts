import { Component, computed, inject, signal } from '@angular/core';
import { PAGE_SIZE_LISTADO } from '../../../../api/api';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Paginador } from '../../../../shared/ui/componentes/paginador/paginador';
import { filasMinimasDe, totalPaginado } from '../../../../shared/ui/componentes/paginador/paginacion';
import { Orden } from '../../../../shared/ui/componentes/tabla/orden';
import { FuenteFilas, Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { MunicipioDialogoService } from '../../dialogos/municipio/municipio-dialogo-service';

// Una fila de la tabla: el municipio y los nombres de su provincia y su comunidad.
export type MunicipioFila = Municipio & { provincia: string; comunidad: string };

// Todos los municipios (unos 8.100), por páginas, con su provincia y su comunidad.
@Component({
  imports: [Tabla, Columna, Boton, Paginador],
  templateUrl: './municipio-listado.html',
})
export class MunicipioListado {
  private readonly municipioDialogoService = inject(MunicipioDialogoService);

  // La primera página es la 0. Al cambiarla, los municipios se vuelven a pedir.
  protected readonly pagina = signal(0);
  protected readonly tamanoPagina = PAGE_SIZE_LISTADO;
  protected readonly municipios = inject(MunicipioApi).listPage(this.pagina);
  protected readonly total = totalPaginado(this.municipios, this.pagina);
  protected readonly filasMinimas = filasMinimasDe(this.total, this.tamanoPagina);

  // La API solo da el id de la provincia. Las provincias (unas 52) y las comunidades (unas 19) se piden una vez y
  // se cruzan aquí. Cuando la API mande los padres dentro de cada municipio (T12), esto sobra.
  private readonly provincias = inject(ProvinciaApi).list();
  private readonly comunidades = inject(ComunidadApi).list();

  // Preparado para T21: la tabla emite el orden y la página lo guarda. Todavía no se manda a la API
  // (`sort` de GET /api/municipios no existe), así que no se usa en la petición.
  protected readonly orden = signal<Orden | null>(null);

  private readonly filasCompletas = computed<MunicipioFila[]>(() => {
    if (!this.municipios.hasValue() || !this.provincias.hasValue() || !this.comunidades.hasValue()) {
      return [];
    }
    const comunidades = new Map(this.comunidades.value().map((c) => [c.id, c.nombre]));
    const provincias = new Map(
      this.provincias.value().map((p) => [p.id, { nombre: p.nombre, comunidad: comunidades.get(p.comunidadId) ?? '' }]),
    );
    return this.municipios.value().content.map((m) => ({
      ...m,
      provincia: provincias.get(m.provinciaId)?.nombre ?? '',
      comunidad: provincias.get(m.provinciaId)?.comunidad ?? '',
    }));
  });

  protected readonly filas: FuenteFilas<MunicipioFila> = {
    hasValue: () => this.municipios.hasValue() && this.provincias.hasValue() && this.comunidades.hasValue(),
    value: () => this.filasCompletas(),
    error: () => this.municipios.error() ?? this.provincias.error() ?? this.comunidades.error(),
  };

  // Al cerrarse el diálogo (se haya borrado, editado o creado algo) se vuelve a pedir la misma página.
  protected abrirMunicipio(municipio?: Municipio): void {
    this.municipioDialogoService.abrir({ municipio }).subscribe(() => this.municipios.reload());
  }
}
