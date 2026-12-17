import { Component, inject, signal, viewChild } from '@angular/core';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { DatoEdicion, DialogoEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoNombre, campoProvincia } from '../campos-formulario-territorio';

@Component({
  imports: [DialogoEdicion],
  templateUrl: './municipio-dialogo.html',
})
export class MunicipioDialogo {
  private readonly municipio = inject<Municipio>(MAT_DIALOG_DATA);
  private readonly municipioApi = inject(MunicipioApi);

  // Las peticiones usan el id, que no cambia. El título, el nombre guardado.
  private readonly id: number;
  protected readonly nombre = signal(this.municipio.nombre);

  // Todas las provincias, para la lista del campo. Llegan después de crear el formulario.
  private readonly provincias = inject(ProvinciaApi).listar();
  // El diálogo de la plantilla, para leer la provincia que se está eligiendo en la lista.
  private readonly dialogo = viewChild(DialogoEdicion);
  // La comunidad se pide cuando ya han llegado las provincias, que son las que saben su id.
  private readonly comunidad = inject(ComunidadApi).leer(() => this.idDeComunidad());

  constructor() {
    const id = this.municipio.id;
    if (id === undefined) {
      throw new Error('El diálogo necesita un municipio ya guardado, con id');
    }
    this.id = id;
  }

  protected readonly campos = [
    campoCodigo({ digitos: 5, valor: this.municipio.codigo }),
    { ...campoNombre(this.municipio.nombre), enTitulo: true },
    // Junto al código, para que los dos que se editan vayan en la misma línea.
    { ...campoProvincia(() => this.opcionesProvincia(), String(this.municipio.provinciaId)), columnas: 2 as const },
  ];
  protected readonly datos: DatoEdicion[] = [
    // Dos columnas: hay nombres de comunidad largos.
    { etiqueta: 'Comunidad', columnas: 2, valor: () => this.nombreDeComunidad() },
  ];

  // Lista vacía mientras las provincias no han llegado.
  private opcionesProvincia() {
    if (!this.provincias.hasValue()) {
      return [];
    }
    return this.provincias.value().map((p) => ({ valor: String(p.id), texto: p.nombre }));
  }

  // La comunidad de la provincia elegida en la lista. Sin valor mientras no han llegado las provincias
  // o no hay ninguna elegida: la petición de la comunidad espera.
  private idDeComunidad(): number | undefined {
    if (!this.provincias.hasValue()) {
      return undefined;
    }
    const elegida = this.dialogo()?.valor('provinciaId');
    return this.provincias.value().find((p) => String(p.id) === elegida)?.comunidadId;
  }

  // Vacío mientras la petición no ha llegado.
  private nombreDeComunidad(): string {
    if (!this.comunidad.hasValue()) {
      return '';
    }
    return this.comunidad.value().nombre;
  }

  // La lista da el id como texto y la API lo quiere como número.
  protected readonly guardar = ({ codigo, nombre, provinciaId }: Record<string, string>) =>
    this.municipioApi.editar(this.id, { codigo, nombre, provinciaId: Number(provinciaId) });
  protected readonly borrar = () => this.municipioApi.borrar(this.id);
  protected readonly confirmacionBorrado = () => ({
    titulo: 'Borrar municipio',
    mensaje: `¿Borrar el municipio "${this.nombre()}"?`,
    textoBoton: 'Borrar',
  });

  protected alGuardar(municipioGuardado: Municipio): void {
    this.nombre.set(municipioGuardado.nombre);
  }
}
