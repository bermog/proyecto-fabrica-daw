import { Component, effect, inject, signal } from '@angular/core';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { Comunidad } from '../../../../api/territorios/comunidad/comunidad.model';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { ValoresFormulario } from '../../../../shared/ui/componentes/formulario/formulario';
import { DatoEdicion, DialogoEdicion, EntidadEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoNombre } from '../campos-formulario-territorio';
import { ProvinciaDialogoService } from '../provincia/provincia-dialogo-service';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';

export interface DatosComunidadDialogo {
  comunidad?: Comunidad;
}

@Component({
  imports: [DialogoEdicion, Tabla, Columna, Boton],
  templateUrl: './comunidad-dialogo.html',
})
export class ComunidadDialogo {
  private readonly comunidad = inject<DatosComunidadDialogo>(MAT_DIALOG_DATA).comunidad;
  private readonly comunidadApi = inject(ComunidadApi);
  private readonly municipioApi = inject(MunicipioApi);
  private readonly provinciaDialogoService = inject(ProvinciaDialogoService);

  protected readonly entidad: EntidadEdicion = { nombre: 'comunidad autónoma', femenina: true };

  protected readonly id = signal(this.comunidad?.id);
  protected readonly guardada = signal(this.comunidad);

  protected readonly campos = [
    campoCodigo({ digitos: 2, valor: this.comunidad?.codigo, opcional: !this.comunidad }),
    campoNombre(this.comunidad?.nombre),
  ];

  protected readonly provincias = inject(ProvinciaApi).listByComunidad(() => this.id());
  // El campo sale vacío hasta que han llegado todas las respuestas, para no enseñar una suma a medias.
  private readonly totalMunicipios = signal(0);
  private readonly respuestasPendientes = signal(0);

  constructor() {
    effect((onCleanup) => {
      this.totalMunicipios.set(0);
      if (!this.provincias.hasValue()) {
        return;
      }
      this.respuestasPendientes.set(this.provincias.value().length);
      const peticiones = this.provincias.value().map((provincia) =>
        this.municipioApi.countByProvincia(provincia.id).subscribe({
          next: (total) => this.totalMunicipios.update((suma) => suma + total),
          // Cada petición termina una vez, con su respuesta o con un error: si una falla, queda la suma de las demás
          error: () => this.respuestasPendientes.update((n) => n - 1),
          complete: () => this.respuestasPendientes.update((n) => n - 1),
        }),
      );
      // Si llega otra lista de provincias, se cancelan las peticiones anteriores
      onCleanup(() => peticiones.forEach((peticion) => peticion.unsubscribe()));
    });
  }

  protected readonly datos: DatoEdicion[] = [
    { etiqueta: 'Municipios', columnas: 1, valor: () => this.numeroDeMunicipios() },
    { etiqueta: 'Provincias', columnas: 4, valor: () => this.numeroDeProvincias() },
  ];

  protected tituloLista(): string {
    if (this.numeroDeProvincias() === 1) {
      return 'Provincia';
    }
    return 'Provincias';
  }

  private numeroDeProvincias(): number | string {
    if (this.id() === undefined) {
      return 0;
    }
    if (!this.provincias.hasValue()) {
      return '';
    }
    return this.provincias.value().length;
  }

  private numeroDeMunicipios(): number | string {
    if (this.id() === undefined) {
      return 0;
    }
    if (!this.provincias.hasValue() || this.respuestasPendientes() > 0) {
      return '';
    }
    return this.totalMunicipios();
  }

  // Sin código no se manda: undefined no viaja en el JSON y lo genera la API.
  protected readonly crear = (valores: ValoresFormulario) => {
    const comunidad = valores as Comunidad;
    return this.comunidadApi.create({ ...comunidad, codigo: comunidad.codigo || undefined });
  };
  protected readonly editar = (id: number, valores: ValoresFormulario) => this.comunidadApi.update(id, valores as Comunidad);
  protected readonly borrar = (id: number) => this.comunidadApi.delete(id);

  // La provincia se abre encima, con su comunidad fija. Al cerrarse (se haya borrado o editado algo) se vuelve a pedir
  protected abrirProvincia(provincia: Provincia): void {
    this.provinciaDialogoService.abrir({ provincia }).subscribe(() => this.provincias.reload());
  }

  protected nuevaProvincia(): void {
    this.provinciaDialogoService.abrir({ comunidad: this.guardada() }).subscribe(() => this.provincias.reload());
  }
}
