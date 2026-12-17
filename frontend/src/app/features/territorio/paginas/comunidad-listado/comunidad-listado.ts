import { Component, inject } from '@angular/core';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { Comunidad } from '../../../../api/territorios/comunidad/comunidad.model';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { ComunidadDialogoService } from '../../dialogos/comunidad/comunidad-dialogo-service';
import { ComunidadFormularioService } from '../../dialogos/comunidad/comunidad-formulario-service';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';

@Component({
  imports: [Tabla, Columna, Boton],
  templateUrl: './comunidad-listado.html',
})
export class ComunidadListado {
  private readonly comunidadApi = inject(ComunidadApi);
  private readonly comunidadDialogoService = inject(ComunidadDialogoService);
  private readonly comunidadFormularioService = inject(ComunidadFormularioService);

  protected readonly comunidades = this.comunidadApi.listar();

  // Al cerrarse el diálogo (se haya borrado o editado algo) se vuelve a pedir el listado.
  protected abrirComunidad(comunidad: Comunidad): void {
    this.comunidadDialogoService.abrir(comunidad).subscribe(() => this.comunidades.reload());
  }

  protected nuevaComunidad(): void {
    this.comunidadFormularioService.abrir().subscribe((guardada) => {
      if (guardada) {
        this.comunidades.reload();
      }
    });
  }
}
