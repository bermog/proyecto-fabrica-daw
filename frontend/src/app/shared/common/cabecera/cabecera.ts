import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Barra de arriba con el logo de la fábrica, que lleva a la pantalla de inicio
@Component({
  imports: [RouterLink],
  selector: 'hg-cabecera',
  templateUrl: './cabecera.html',
  host: { class: 'c-cabecera l-flex l-flex--align-items-center l-flex--gap-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cabecera {}
