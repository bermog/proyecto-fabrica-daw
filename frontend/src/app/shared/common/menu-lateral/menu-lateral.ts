import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Icono, NombreIcono } from '../../ui/componentes/icono/icono';

interface EntradaMenu {
  etiqueta: string;
  ruta: string;
  icono: NombreIcono;
}

interface GrupoMenu {
  etiqueta: string;
  icono: NombreIcono;
  // Página a la que lleva el grupo: cada entrada es un fragmento (#id) de ella, el id de su sección
  rutaBase: string;
  entradas: Omit<EntradaMenu, 'icono'>[];
}

// Menú de la izquierda. Cada entrada lleva a una sección y la actual se marca
@Component({
  imports: [RouterLink, RouterLinkActive, Icono],
  selector: 'hg-menu-lateral',
  templateUrl: './menu-lateral.html',
  host: { class: 'c-menu l-flex l-flex--direction-column l-flex--gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuLateral {
  protected readonly entradas: EntradaMenu[] = [{ etiqueta: 'Territorios', ruta: '/territorios', icono: 'mapa' }];

  // Temporal: se borra después del sprint del 22 de diciembre
  protected readonly diseno: GrupoMenu = {
    etiqueta: 'Diseño',
    icono: 'libro',
    rutaBase: '/diseno',
    entradas: [
      { etiqueta: 'Colores', ruta: 'colores' },
      { etiqueta: 'Gamas', ruta: 'gamas' },
      { etiqueta: 'Contraste', ruta: 'contraste' },
      { etiqueta: 'Tipografía', ruta: 'tipografia' },
      { etiqueta: 'Espaciado', ruta: 'espaciado' },
      { etiqueta: 'Sombras', ruta: 'sombras' },
      { etiqueta: 'Bordes y movimiento', ruta: 'radios' },
      { etiqueta: 'Iconos y logo', ruta: 'iconos' },
      { etiqueta: 'Botones', ruta: 'botones' },
      { etiqueta: 'Formularios', ruta: 'formularios' },
      { etiqueta: 'Componentes', ruta: 'componentes' },
      { etiqueta: 'Diálogos', ruta: 'dialogos' },
      { etiqueta: 'Layouts', ruta: 'layouts' },
    ],
  };

  // Arranca desplegado si ya se está dentro del grupo (por ejemplo al recargar la página)
  // El fragmento tiene que coincidir con el de la URL para marcar la entrada
  protected readonly coincidencia = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'exact' } as const;

  private readonly router = inject(Router);
  protected readonly disenoAbierto = signal(this.dentroDeDiseno());

  // Desde fuera del grupo, pulsarlo lleva a su página y lo despliega; ya dentro, lo pliega o lo despliega
  protected alternarDiseno(): void {
    if (this.dentroDeDiseno()) {
      this.disenoAbierto.update((abierto) => !abierto);
    } else {
      this.disenoAbierto.set(true);
      this.router.navigateByUrl(this.diseno.rutaBase);
    }
  }

  private dentroDeDiseno(): boolean {
    return this.router.url.startsWith(this.diseno.rutaBase);
  }
}
