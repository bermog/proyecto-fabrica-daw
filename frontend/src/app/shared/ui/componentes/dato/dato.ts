import { Component, input } from '@angular/core';

// Un dato de solo lectura: su etiqueta arriba y su valor debajo como texto, sin caja de texto, porque una caja
// dice «aquí se puede escribir» y este valor no se puede cambiar (el número de municipios de una
// provincia, la comunidad de la que se viene). No es un campo desactivado: se dibuja siempre así.
// Ocupa el sitio de un campo en la rejilla del formulario y mide lo mismo.
@Component({
  selector: 'hg-dato',
  templateUrl: './dato.html',
  host: { class: 'c-dato l-flex l-flex--direction-column l-flex--gap-1' },
})
export class Dato {
  readonly etiqueta = input.required<string>();
  readonly valor = input<string | number | null | undefined>('');
}
