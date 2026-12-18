import { Component, computed, inject, signal } from '@angular/core';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { Comunidad } from '../../../../api/territorios/comunidad/comunidad.model';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Orden, ordenar } from '../../../../shared/ui/componentes/tabla/orden';
import { FuenteFilas, Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { ComunidadDialogoService } from '../../dialogos/comunidad/comunidad-dialogo-service';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';

@Component({
  imports: [Tabla, Columna, Boton],
  templateUrl: './comunidad-listado.html',
})
export class ComunidadListado {
  private readonly comunidadApi = inject(ComunidadApi);
  private readonly comunidadDialogoService = inject(ComunidadDialogoService);

  protected readonly comunidades = this.comunidadApi.list();

  // Son unas 19: el orden se hace aquí, en el navegador.
  protected readonly orden = signal<Orden | null>(null);
  private readonly filasVisibles = computed(() =>
    ordenar(this.comunidades.hasValue() ? this.comunidades.value() : [], this.orden()),
  );
  protected readonly filas: FuenteFilas<Comunidad> = {
    hasValue: () => this.comunidades.hasValue(),
    value: () => this.filasVisibles(),
    error: () => this.comunidades.error(),
  };

  // Al cerrarse el diálogo (se haya borrado, editado o creado algo) se vuelve a pedir el listado.
  protected abrirComunidad(comunidad?: Comunidad): void {
    this.comunidadDialogoService.abrir({ comunidad }).subscribe(() => this.comunidades.reload());
  }
}
