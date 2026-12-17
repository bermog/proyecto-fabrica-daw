import { ChangeDetectionStrategy, Component } from '@angular/core';

// Barra de arriba con el nombre de la fábrica
@Component({
  selector: 'hg-cabecera',
  templateUrl: './cabecera.html',
  host: { class: 'c-cabecera l-flex l-flex--align-items-center l-flex--gap-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cabecera {}
