import { Component, input, output } from '@angular/core';
import { Icono } from '../icono/icono';
import { Boton } from '../boton/boton';

// Marco de todos los diálogos: cabecera con el título y la ×, y el contenido proyectado.
// La ventana (forma, color, sombra) la abre MatDialog con la clase c-ventana.
// La × solo avisa con `cerrar`: quien usa hg-dialogo decide si cierra o pregunta antes.
@Component({
  selector: 'hg-dialogo',
  imports: [Icono, Boton],
  templateUrl: './dialogo.html',
  host: { class: 'c-dialogo l-flex l-flex--direction-column l-flex--gap-3' },
})
export class Dialogo {
  readonly titulo = input.required<string>();
  readonly cerrar = output<void>();
}
