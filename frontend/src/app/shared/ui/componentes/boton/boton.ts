import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Botón con el diseño de c-boton, como componente de atributo sobre un <button> nativo:
//   <button hgBoton class="c-boton--size-m c-boton--importancia-primaria" (click)="...">Guardar</button>
// El host aporta la clase base c-boton y la colocación de icono y texto (una fila centrada).
// Quien lo usa escribe en el <button> las clases de aspecto c-boton* y de colocación l-*
// (Angular las fusiona con las del host), el atributo nativo disabled y, en los botones de
// solo icono, aria-label y title.
@Component({
  selector: 'button[hgBoton]',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // La clase base es estática para que el botón nazca ya con su aspecto, sin un instante de botón nativo.
  host: {
    class: 'c-boton l-flex l-flex--inline l-flex--align-items-center l-flex--justify-content-center l-flex--gap-2',
    '[attr.type]': 'tipo()',
  },
})
export class Boton {
  // 'submit' para el botón que envía un formulario
  readonly tipo = input<'button' | 'submit' | 'reset'>('button');
}
