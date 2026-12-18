import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Icono, NombreIcono } from '../../ui/componentes/icono/icono';

interface EntradaMenu {
  etiqueta: string;
  ruta: string;
}

interface GrupoMenu {
  // Identifica al grupo: es el id de su lista (`menu-<id>`) y la clave de si está desplegado
  id: string;
  etiqueta: string;
  icono: NombreIcono;
  // Página a la que lleva el grupo al pulsarlo desde fuera
  rutaBase: string;
  // Con fragmento, cada entrada es un fragmento (#id) de la página del grupo, el id de su sección.
  // Sin él, cada entrada es una página que cuelga de la del grupo (`rutaBase/ruta`).
  conFragmento: boolean;
  entradas: EntradaMenu[];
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
  protected readonly grupos: GrupoMenu[] = [
    {
      id: 'territorios',
      etiqueta: 'Territorios',
      icono: 'mapa',
      rutaBase: '/territorios',
      conFragmento: false,
      entradas: [
        { etiqueta: 'Comunidades', ruta: 'comunidades' },
        { etiqueta: 'Provincias', ruta: 'provincias' },
        { etiqueta: 'Municipios', ruta: 'municipios' },
      ],
    },
    // Temporal: se borra después del sprint del 22 de diciembre
    {
      id: 'diseno',
      etiqueta: 'Diseño',
      icono: 'libro',
      rutaBase: '/diseno',
      conFragmento: true,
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
    },
  ];

  // El fragmento tiene que coincidir con el de la URL para marcar la entrada
  protected readonly coincidencia = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'exact' } as const;
  protected readonly coincidenciaPagina = { paths: 'subset', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' } as const;

  private readonly router = inject(Router);
  // Los grupos desplegados. Arranca desplegado el grupo en el que ya se está (por ejemplo al recargar la página)
  protected readonly abiertos = signal<ReadonlySet<string>>(
    new Set(this.grupos.filter((grupo) => this.dentroDe(grupo)).map((grupo) => grupo.id)),
  );

  protected estaAbierto(grupo: GrupoMenu): boolean {
    return this.abiertos().has(grupo.id);
  }

  // Desde fuera del grupo, pulsarlo lleva a su página y lo despliega; ya dentro, lo pliega o lo despliega
  protected alternar(grupo: GrupoMenu): void {
    if (this.dentroDe(grupo)) {
      this.abiertos.update((abiertos) => {
        const nuevos = new Set(abiertos);
        if (!nuevos.delete(grupo.id)) {
          nuevos.add(grupo.id);
        }
        return nuevos;
      });
    } else {
      this.abiertos.update((abiertos) => new Set(abiertos).add(grupo.id));
      this.router.navigateByUrl(grupo.rutaBase);
    }
  }

  private dentroDe(grupo: GrupoMenu): boolean {
    return this.router.url.startsWith(grupo.rutaBase);
  }
}
