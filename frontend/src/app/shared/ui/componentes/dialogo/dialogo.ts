import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icono } from '../icono/icono';
import { Boton } from '../boton/boton';

// Marco de todos los diálogos: cabecera con el título y la ×, y el contenido proyectado.
// Con `editable` el título es un campo y se enlaza en los dos sentidos: [(titulo)]="nombre".
// La ventana (forma, color, sombra) la abre MatDialog con la clase c-ventana.
// La × solo avisa con `cerrar`: quien usa hg-dialogo decide si cierra o pregunta antes.
@Component({
  selector: 'hg-dialogo',
  imports: [FormsModule, Icono, Boton],
  templateUrl: './dialogo.html',
  host: { class: 'c-dialogo l-flex l-flex--direction-column l-flex--gap-4' },
})
export class Dialogo {
  readonly titulo = model.required<string>();
  // Texto pequeño sobre el título que dice qué es (por ejemplo, «Comunidad autónoma»)
  readonly subtitulo = input<string>();
  readonly editable = input(false);
  // Lo que lee un lector de pantalla en el campo del título
  readonly etiquetaTitulo = input('Nombre');
  readonly cerrar = output<void>();
}
