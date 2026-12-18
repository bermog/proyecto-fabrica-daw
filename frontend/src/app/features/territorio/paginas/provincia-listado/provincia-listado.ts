import { Component, computed, effect, inject, signal } from '@angular/core';
import { PAGE_SIZE_LISTADO } from '../../../../api/api';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Paginador } from '../../../../shared/ui/componentes/paginador/paginador';
import { filasMinimasDe } from '../../../../shared/ui/componentes/paginador/paginacion';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Orden, ordenar } from '../../../../shared/ui/componentes/tabla/orden';
import { FuenteFilas, Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { ProvinciaDialogoService } from '../../dialogos/provincia/provincia-dialogo-service';

// Una fila de la tabla: la provincia y el nombre de su comunidad.
export type ProvinciaFila = Provincia & { comunidad: string };

// Todas las provincias, con su comunidad. En el diálogo de una comunidad la comunidad está fija; aquí se puede cambiar.
@Component({
  imports: [Tabla, Columna, Boton, Paginador],
  templateUrl: './provincia-listado.html',
})
export class ProvinciaListado {
  private readonly provinciaDialogoService = inject(ProvinciaDialogoService);

  protected readonly provincias = inject(ProvinciaApi).list();
  // La API solo da el id de la comunidad. Son unas 19: se piden una vez y se cruzan aquí. Cuando la API
  // mande la comunidad dentro de cada provincia (T12), esto sobra.
  private readonly comunidades = inject(ComunidadApi).list();

  private readonly filasCompletas = computed<ProvinciaFila[]>(() => {
    if (!this.provincias.hasValue() || !this.comunidades.hasValue()) {
      return [];
    }
    const nombres = new Map(this.comunidades.value().map((c) => [c.id, c.nombre]));
    return this.provincias.value().map((p) => ({ ...p, comunidad: nombres.get(p.comunidadId) ?? '' }));
  });

  // Son unas 52: el orden se hace aquí, en el navegador.
  protected readonly orden = signal<Orden | null>(null);
  private readonly filasVisibles = computed(() => ordenar(this.filasCompletas(), this.orden()));

  // La API da todas las provincias de una vez, así que se paginan aquí, ya ordenadas.
  // La primera página es la 0. Al ordenar se vuelve a ella.
  protected readonly pagina = signal(0);
  protected readonly tamanoPagina = PAGE_SIZE_LISTADO;
  protected readonly total = computed(() => this.filasVisibles().length);
  protected readonly filasMinimas = filasMinimasDe(this.total, this.tamanoPagina);
  private readonly filasDeLaPagina = computed(() => {
    const desde = this.pagina() * this.tamanoPagina;
    return this.filasVisibles().slice(desde, desde + this.tamanoPagina);
  });
  protected readonly filas: FuenteFilas<ProvinciaFila> = {
    hasValue: () => this.provincias.hasValue() && this.comunidades.hasValue(),
    value: () => this.filasDeLaPagina(),
    error: () => this.provincias.error() ?? this.comunidades.error(),
  };

  constructor() {
    effect(() => {
      this.orden();
      this.pagina.set(0);
    });
    // Si al borrar la última provincia de la última página ésta queda vacía, se vuelve a la anterior.
    effect(() => {
      const ultima = Math.max(Math.ceil(this.total() / this.tamanoPagina) - 1, 0);
      if (this.pagina() > ultima) {
        this.pagina.set(ultima);
      }
    });
  }

  // Al cerrarse el diálogo (se haya borrado, editado o creado algo) se vuelve a pedir el listado.
  protected abrirProvincia(provincia?: Provincia): void {
    this.provinciaDialogoService.abrir({ provincia }).subscribe(() => this.provincias.reload());
  }
}
