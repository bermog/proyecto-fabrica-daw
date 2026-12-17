import { Component, effect, inject, signal } from '@angular/core';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { Comunidad } from '../../../../api/territorios/comunidad/comunidad.model';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { DatoEdicion, DialogoEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoNombre } from '../campos-formulario-territorio';
import { ProvinciaFormularioService } from '../provincia/provincia-formulario-service';
import { ProvinciaDialogoService } from '../provincia/provincia-dialogo-service';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';

@Component({
  imports: [DialogoEdicion, Tabla, Columna, Boton],
  templateUrl: './comunidad-dialogo.html',
})
export class ComunidadDialogo {
  private readonly comunidad = inject<Comunidad>(MAT_DIALOG_DATA);
  private readonly comunidadApi = inject(ComunidadApi);
  private readonly municipioApi = inject(MunicipioApi);
  private readonly provinciaDialogoService = inject(ProvinciaDialogoService);
  private readonly provinciaFormularioService = inject(ProvinciaFormularioService);

  // Las peticiones usan el id, que no cambia. El título, el nombre guardado.
  private readonly id: number;
  protected readonly nombre = signal(this.comunidad.nombre);

  protected readonly campos = [
    campoCodigo({ digitos: 2, valor: this.comunidad.codigo }),
    { ...campoNombre(this.comunidad.nombre), enTitulo: true },
  ];

  protected readonly provincias = inject(ProvinciaApi).listarDeComunidad(() => this.id);
  // Los municipios de una comunidad son la suma de los de cada una de sus provincias.
  // El campo sale vacío hasta que han llegado todas las respuestas, para no enseñar una suma a medias.
  private readonly totalMunicipios = signal(0);
  private readonly respuestasPendientes = signal(0);

  constructor() {
    const id = this.comunidad.id;
    if (id === undefined) {
      throw new Error('El diálogo necesita una comunidad ya guardada, con id');
    }
    this.id = id;

    // Se repite cada vez que llega una lista de provincias nueva.
    effect((onCleanup) => {
      this.totalMunicipios.set(0);
      if (!this.provincias.hasValue()) {
        return;
      }
      this.respuestasPendientes.set(this.provincias.value().length);
      const peticiones = this.provincias.value().map((provincia) =>
        this.municipioApi.contarDeProvincia(provincia.id).subscribe({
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
    { etiqueta: 'Provincias', columnas: 2, valor: () => this.numeroDeProvincias() },
    { etiqueta: 'Municipios', columnas: 2, valor: () => this.numeroDeMunicipios() },
  ];

  protected tituloLista(): string {
    if (this.numeroDeProvincias() === 1) {
      return 'Provincia';
    }
    return 'Provincias';
  }

  // Vacío mientras la lista no ha llegado.
  private numeroDeProvincias(): number | string {
    if (!this.provincias.hasValue()) {
      return '';
    }
    return this.provincias.value().length;
  }

  // Vacío también mientras falte alguna respuesta.
  private numeroDeMunicipios(): number | string {
    if (!this.provincias.hasValue() || this.respuestasPendientes() > 0) {
      return '';
    }
    return this.totalMunicipios();
  }

  protected readonly guardar = ({ codigo, nombre }: Record<string, string>) =>
    this.comunidadApi.editar(this.id, { codigo, nombre });
  protected readonly borrar = () => this.comunidadApi.borrar(this.id);
  protected readonly confirmacionBorrado = () => ({
    titulo: 'Borrar comunidad',
    mensaje: `¿Borrar la comunidad "${this.nombre()}"?`,
    textoBoton: 'Borrar',
  });

  protected alGuardar(comunidadGuardada: Comunidad): void {
    this.nombre.set(comunidadGuardada.nombre);
  }

  // Al cerrarse el diálogo de la provincia (se haya borrado o no) se vuelve a pedir la lista.
  // Los municipios se recalculan solos porque la lista llega nueva.
  protected abrirProvincia(provincia: Provincia): void {
    this.provinciaDialogoService.abrir(provincia).subscribe(() => this.provincias.reload());
  }

  protected nuevaProvincia(): void {
    this.provinciaFormularioService.abrir(this.id).subscribe((guardada) => {
      if (guardada) this.provincias.reload();
    });
  }
}
