import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'hg-cabecera',
  templateUrl: './cabecera.html',
  host: { class: 'c-cabecera' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cabecera {}
