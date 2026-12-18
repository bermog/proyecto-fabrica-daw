import { Component, inject, signal, viewChild } from '@angular/core';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { ValoresFormulario } from '../../../../shared/ui/componentes/formulario/formulario';
import { DatoEdicion, DialogoEdicion, EntidadEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoNombre, campoProvincia } from '../campos-formulario-territorio';

// Sin municipio, el diálogo es para crear uno. Con `provincia` sale con esa provincia elegida.
export interface DatosMunicipioDialogo {
  municipio?: Municipio;
  provincia?: Provincia;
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

  // Sin código al crear: lo genera la API.
  protected readonly campos = [
    campoCodigo({ digitos: 5, valor: this.municipio?.codigo, opcional: !this.municipio }),
    campoNombre(this.municipio?.nombre),
    // Detrás de la comunidad (alFinal): la comunidad bajo el código (1 columna) y la provincia bajo el nombre (4).
    // Es igual se abra desde su página o desde su provincia.
    {
      ...campoProvincia(() => this.listaProvincias(), this.municipio?.provincia ?? this.datosDialogo.provincia),
      columnas: 4 as const,
      alFinal: true,
    },
  ];
  protected readonly datos: DatoEdicion[] = [
    { etiqueta: 'Comunidad autónoma', columnas: 1, valor: () => this.nombreDeComunidad() },
  ];

  // Lista vacía mientras las provincias no han llegado.
  private listaProvincias(): Provincia[] {
    if (!this.provincias.hasValue()) {
      return [];
    }
    return this.provincias.value();
  }

  private nombreDeComunidad(): string {
    const elegida = this.dialogo()?.valor('provincia') as Provincia | null | undefined;
    return elegida?.comunidad.nombre ?? '';
  }

  // Sin código no se manda: undefined no viaja en el JSON y lo genera la API.
  protected readonly crear = (valores: ValoresFormulario) => {
    const municipio = valores as Municipio;
    return this.municipioApi.create({ ...municipio, codigo: municipio.codigo || undefined });
  };
  protected readonly editar = (id: number, valores: ValoresFormulario) => this.municipioApi.update(id, valores as Municipio);
  protected readonly borrar = (id: number) => this.municipioApi.delete(id);
}
