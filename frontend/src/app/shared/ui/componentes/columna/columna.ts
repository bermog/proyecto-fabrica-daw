import { booleanAttribute, Component, input } from '@angular/core';

export type TipoColumna = 'texto';

@Component({
  selector: 'hg-columna',
  template: '',
})
export class Columna {
  readonly campo = input.required<string>();
  readonly titulo = input.required<string>();
  readonly tipo = input<TipoColumna>('texto');
  readonly click = input(false, { transform: booleanAttribute });
  readonly ordenable = input(false, { transform: booleanAttribute });
}
