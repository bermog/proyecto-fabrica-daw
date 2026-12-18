import { booleanAttribute, Component, input } from '@angular/core';

export type TipoColumna = 'texto';

// No dibuja nada: solo guarda cómo es una columna para que la lea hg-tabla.
@Component({
  selector: 'hg-columna',
  template: '',
})
export class Columna {
  readonly campo = input.required<string>();
  readonly titulo = input.required<string>();
  // Para pintar de otra forma una fecha o un precio cuando haga falta.
  readonly tipo = input<TipoColumna>('texto');
  // Marca la columna cuyo texto es un botón, aunque pulsar en cualquier parte de la fila también avisa.
  readonly click = input(false, { transform: booleanAttribute });
  // Su título es un botón que emite el orden por esta columna.
  readonly ordenable = input(false, { transform: booleanAttribute });
}
