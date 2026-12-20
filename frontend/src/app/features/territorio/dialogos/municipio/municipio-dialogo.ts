import { Component, inject, signal, viewChild } from '@angular/core';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { ValoresFormulario } from '../../../../shared/ui/componentes/formulario/formulario';
import { DatoEdicion, DialogoEdicion, EntidadEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoNombre, campoProvincia } from '../campos-formulario-territorio';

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

  protected readonly id = signal(this.municipio?.id);

  private readonly provincias = inject(ProvinciaApi).list();
  private readonly dialogo = viewChild(DialogoEdicion);

  protected readonly campos = [
    campoCodigo({ digitos: 5, valor: this.municipio?.codigo, opcional: !this.municipio }),
    campoNombre(this.municipio?.nombre),
    {
      ...campoProvincia(() => this.listaProvincias(), this.municipio?.provincia ?? this.datosDialogo.provincia),
      columnas: 4 as const,
      alFinal: true,
    },
  ];
  protected readonly datos: DatoEdicion[] = [
    { etiqueta: 'Comunidad autónoma', columnas: 1, valor: () => this.nombreDeComunidad() },
  ];

  private listaProvincias(): Provincia[] {
    if (!this.provincias.hasValue()) {
      return [];
    }
    return this.provincias.value().data;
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
