import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'button[hgBoton]',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // La clase base es estática para que el botón nazca ya con su aspecto, sin un instante de botón nativo.
  host: {
    class: 'c-boton',
    '[attr.type]': 'tipo()',
  },
})
export class Boton {
  readonly tipo = input<'button' | 'submit' | 'reset'>('button');
}
