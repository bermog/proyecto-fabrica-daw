import { Component, inject, signal } from '@angular/core';
import { PAGE_SIZE } from '../../../../api/api';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { Comunidad } from '../../../../api/territorios/comunidad/comunidad.model';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { Paginador } from '../../../../shared/ui/componentes/paginador/paginador';
import { filasMinimasDe, totalPaginado } from '../../../../shared/ui/componentes/paginador/paginacion';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { ValoresFormulario } from '../../../../shared/ui/componentes/formulario/formulario';
import { DatoEdicion, DialogoEdicion, EntidadEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoComunidad, campoNombre } from '../campos-formulario-territorio';
import { MunicipioDialogoService } from '../municipio/municipio-dialogo-service';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';

// Sin provincia, el diálogo es para crear una. Con `comunidad` sale con esa comunidad elegida.
export interface DatosProvinciaDialogo {
  provincia?: Provincia;
  comunidad?: Comunidad;
}

@Component({
  imports: [DialogoEdicion, Tabla, Columna, Paginador, Boton],
  templateUrl: './provincia-dialogo.html',
})
export class ProvinciaDialogo {
  private readonly datosDialogo = inject<DatosProvinciaDialogo>(MAT_DIALOG_DATA);
  private readonly provincia = this.datosDialogo.provincia;
  private readonly provinciaApi = inject(ProvinciaApi);
  private readonly municipioDialogoService = inject(MunicipioDialogoService);

  protected readonly entidad: EntidadEdicion = { nombre: 'provincia', femenina: true };

  // Una provincia nueva no tiene id hasta que se guarda: entonces el diálogo pasa a ser el de una
  // provincia que existe, y la lista de municipios se pide.
  protected readonly id = signal(this.provincia?.id);
  // La provincia guardada más reciente: un municipio nuevo sale con ella elegida.
  protected readonly guardada = signal(this.provincia);

  // Todas las comunidades, para la lista del campo. Llegan después de crear el formulario.
  private readonly comunidades = inject(ComunidadApi).list();

  // Sin código al crear: lo genera la API.
  protected readonly campos = [
    campoCodigo({ digitos: 2, valor: this.provincia?.codigo, opcional: !this.provincia }),
    campoNombre(this.provincia?.nombre),
    // Detrás del total de municipios (alFinal): el total bajo el código (1 columna) y la comunidad bajo el nombre (4).
    // Es igual se abra desde su página o desde su comunidad.
    {
      ...campoComunidad(() => this.listaComunidades(), this.provincia?.comunidad ?? this.datosDialogo.comunidad),
      columnas: 4 as const,
      alFinal: true,
    },
  ];

  // Lista vacía mientras las comunidades no han llegado.
  private listaComunidades(): Comunidad[] {
    if (!this.comunidades.hasValue()) {
      return [];
    }
    return this.comunidades.value();
  }

  // La primera página es la 0. Al cambiarla, los municipios se vuelven a pedir.
  protected readonly pagina = signal(0);
  protected readonly tamanoPagina = PAGE_SIZE;
  protected readonly municipios = inject(MunicipioApi).listByProvincia(() => this.id(), this.pagina);
  // Mientras se carga otra página conserva el total anterior y el paginador no se queda sin total (ADR-04).
  protected readonly total = totalPaginado(this.municipios, this.pagina);
  // Solo con más de una página, para que la última mida como las demás y las flechas no suban.
  protected readonly filasMinimas = filasMinimasDe(this.total, this.tamanoPagina);
  protected readonly datos: DatoEdicion[] = [{ etiqueta: 'Municipios', columnas: 1, valor: () => this.total() }];

  protected tituloLista(): string {
    if (this.total() === 1) {
      return 'Municipio';
    }
    return 'Municipios';
  }

  // Sin código no se manda: undefined no viaja en el JSON y lo genera la API.
  protected readonly crear = (valores: ValoresFormulario) => {
    const provincia = valores as Provincia;
    return this.provinciaApi.create({ ...provincia, codigo: provincia.codigo || undefined });
  };
  protected readonly editar = (id: number, valores: ValoresFormulario) => this.provinciaApi.update(id, valores as Provincia);
  protected readonly borrar = (id: number) => this.provinciaApi.delete(id);

  // El municipio se abre encima, con su provincia fija. Al cerrarse (se haya borrado o editado algo) se vuelve a pedir la misma página.
  protected abrirMunicipio(municipio: Municipio): void {
    this.municipioDialogoService.abrir({ municipio }).subscribe(() => this.municipios.reload());
  }

  protected nuevoMunicipio(): void {
    this.municipioDialogoService.abrir({ provincia: this.guardada() }).subscribe(() => this.municipios.reload());
  }
}
