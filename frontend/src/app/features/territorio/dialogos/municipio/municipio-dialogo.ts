import { Component, inject, signal, viewChild } from '@angular/core';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { DatoEdicion, DialogoEdicion, EntidadEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoNombre, campoProvincia } from '../campos-formulario-territorio';

// Sin municipio, el diálogo es para crear uno. Con `provinciaId` sale con esa provincia elegida.
export interface DatosMunicipioDialogo {
  municipio?: Municipio;
  provinciaId?: number;
}

@Component({
  imports: [DialogoEdicion],
  templateUrl: './municipio-dialogo.html',
})
export class MunicipioDialogo {
  private readonly datosDialogo = inject<DatosMunicipioDialogo>(MAT_DIALOG_DATA);
  private readonly municipio = this.datosDialogo.municipio;
  private readonly municipioApi = inject(MunicipioApi);

  protected readonly entidad: EntidadEdicion = { nombre: 'municipio', femenina: false };

  // Un municipio nuevo no tiene id hasta que se guarda: entonces el diálogo pasa a ser el de un municipio que existe.
  protected readonly id = signal(this.municipio?.id);

  // Todas las provincias, para la lista del campo. Llegan después de crear el formulario.
  private readonly provincias = inject(ProvinciaApi).list();
  // El diálogo de la plantilla, para leer la provincia que se está eligiendo en la lista.
  private readonly dialogo = viewChild(DialogoEdicion);
  // La comunidad se pide cuando ya han llegado las provincias, que son las que saben su id.
  private readonly comunidad = inject(ComunidadApi).get(() => this.idDeComunidad());

  // Sin código al crear: lo genera la API.
  protected readonly campos = [
    campoCodigo({ digitos: 5, valor: this.municipio?.codigo, opcional: !this.municipio }),
    campoNombre(this.municipio?.nombre),
    // Detrás de la comunidad (alFinal): la comunidad bajo el código (1 columna) y la provincia bajo el nombre (4).
    // Es igual se abra desde su página o desde su provincia.
    {
      ...campoProvincia(
        () => this.opcionesProvincia(),
        String(this.municipio?.provinciaId ?? this.datosDialogo.provinciaId ?? ''),
      ),
      columnas: 4 as const,
      alFinal: true,
    },
  ];
  protected readonly datos: DatoEdicion[] = [
    { etiqueta: 'Comunidad autónoma', columnas: 1, valor: () => this.nombreDeComunidad() },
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
  // Sin código no se manda: undefined no viaja en el JSON y lo genera la API.
  protected readonly crear = ({ codigo, nombre, provinciaId }: Record<string, string>) =>
    this.municipioApi.create({ codigo: codigo || undefined, nombre, provinciaId: Number(provinciaId) });
  protected readonly editar = (id: number, { codigo, nombre, provinciaId }: Record<string, string>) =>
    this.municipioApi.update(id, { codigo, nombre, provinciaId: Number(provinciaId) });
  protected readonly borrar = (id: number) => this.municipioApi.delete(id);
}
