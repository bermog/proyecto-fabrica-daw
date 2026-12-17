import { Component, effect, inject, signal } from '@angular/core';
import { TAMANO_PAGINA } from '../../../../api/api';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { Paginador } from '../../../../shared/ui/componentes/paginador/paginador';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { DatoEdicion, DialogoEdicion } from '../../../../shared/ui/dialogos/edicion/dialogo-edicion';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { campoCodigo, campoComunidad, campoNombre } from '../campos-formulario-territorio';
import { MunicipioFormularioService } from '../municipio/municipio-formulario-service';
import { MunicipioDialogoService } from '../municipio/municipio-dialogo-service';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';

@Component({
  imports: [DialogoEdicion, Tabla, Columna, Paginador, Boton],
  templateUrl: './provincia-dialogo.html',
})
export class ProvinciaDialogo {
  private readonly provincia = inject<Provincia>(MAT_DIALOG_DATA);
  private readonly provinciaApi = inject(ProvinciaApi);
  private readonly municipioDialogoService = inject(MunicipioDialogoService);
  private readonly municipioFormularioService = inject(MunicipioFormularioService);

  // Las peticiones usan el id, que no cambia. El título, el nombre guardado.
  private readonly id: number;
  protected readonly nombre = signal(this.provincia.nombre);

  // Todas las comunidades, para la lista del campo. Llegan después de crear el formulario.
  private readonly comunidades = inject(ComunidadApi).listar();

  protected readonly campos = [
    campoCodigo({ digitos: 2, valor: this.provincia.codigo }),
    { ...campoNombre(this.provincia.nombre), enTitulo: true },
    // Detrás del total de municipios, con las 3 columnas que quedan libres en la línea.
    { ...campoComunidad(() => this.opcionesComunidad(), String(this.provincia.comunidadId)), columnas: 3 as const, alFinal: true },
  ];

  // Lista vacía mientras las comunidades no han llegado.
  private opcionesComunidad() {
    if (!this.comunidades.hasValue()) {
      return [];
    }
    return this.comunidades.value().map((c) => ({ valor: String(c.id), texto: c.nombre }));
  }

  // La primera página es la 0. Al cambiarla, los municipios se vuelven a pedir.
  protected readonly pagina = signal(0);
  protected readonly tamanoPagina = TAMANO_PAGINA;
  protected readonly municipios = inject(MunicipioApi).listarDeProvincia(() => this.id, this.pagina);
  // El total lo guarda el effect del constructor cuando llegan datos. Mientras se carga otra página
  // no hay datos y nadie lo toca, así que conserva el valor anterior y el paginador no se queda sin total (ADR-04).
  protected readonly total = signal(0);
  protected readonly datos: DatoEdicion[] = [{ etiqueta: 'Municipios', valor: () => this.total() }];

  protected tituloLista(): string {
    if (this.total() === 1) {
      return 'Municipio';
    }
    return 'Municipios';
  }

  constructor() {
    const id = this.provincia.id;
    if (id === undefined) {
      throw new Error('El diálogo necesita una provincia ya guardada, con id');
    }
    this.id = id;

    // Cuando llegan datos se guarda el total. Si se borra el último municipio de una página que no es
    // la primera, la página llega vacía y se vuelve a la anterior.
    // Este effect se ejecuta antes que el de hg-tabla, así que la tabla no llega a guardar esa lista vacía.
    effect(() => {
      if (!this.municipios.hasValue()) return;
      const { content, page } = this.municipios.value();
      this.total.set(page.totalElements);
      if (content.length === 0 && this.pagina() > 0) {
        this.pagina.update((pagina) => pagina - 1);
      }
    });
  }

  // La lista da el id como texto y la API lo quiere como número.
  protected readonly guardar = ({ codigo, nombre, comunidadId }: Record<string, string>) =>
    this.provinciaApi.editar(this.id, { codigo, nombre, comunidadId: Number(comunidadId) });
  protected readonly borrar = () => this.provinciaApi.borrar(this.id);
  protected readonly confirmacionBorrado = () => ({
    titulo: 'Borrar provincia',
    mensaje: `¿Borrar la provincia "${this.nombre()}"?`,
    textoBoton: 'Borrar',
  });

  protected alGuardar(provinciaGuardada: Provincia): void {
    this.nombre.set(provinciaGuardada.nombre);
  }

  // Al cerrarse el diálogo del municipio (se haya borrado o no) se vuelve a pedir la misma página.
  // Solo si hay más de una página: así la última mide como las demás y las flechas no suben.
  protected filasMinimas(): number {
    if (this.total() > this.tamanoPagina) {
      return this.tamanoPagina;
    }
    return 0;
  }

  protected abrirMunicipio(municipio: Municipio): void {
    this.municipioDialogoService.abrir(municipio).subscribe(() => this.municipios.reload());
  }

  protected nuevoMunicipio(): void {
    this.municipioFormularioService.abrir(this.id).subscribe((guardado) => {
      if (guardado) this.municipios.reload();
    });
  }
}
