import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icono, NombreIcono } from '../../ui/componentes/icono/icono';

interface EntradaMenu {
  etiqueta: string;
  ruta: string;
  icono: NombreIcono;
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
}
