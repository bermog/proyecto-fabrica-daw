import { Component, input } from '@angular/core';

@Component({
  selector: 'hg-dato',
  templateUrl: './dato.html',
  host: { class: 'c-dato l-flex l-flex--direction-column l-flex--gap-1' },
})
export class Dato {
  readonly etiqueta = input.required<string>();
  readonly valor = input<string | number | null | undefined>('');
}
