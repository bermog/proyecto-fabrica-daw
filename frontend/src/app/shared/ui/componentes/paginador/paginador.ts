import { Component, computed, input, model } from '@angular/core';
import { Icono } from '../icono/icono';
import { Boton } from '../boton/boton';

// Paginación de un listado: «1 – 20 de 266» con los botones de anterior y siguiente. La primera página es la 0.
@Component({
  selector: 'hg-paginador',
  imports: [Icono, Boton],
  templateUrl: './paginador.html',
  host: { class: 'c-paginador l-flex l-flex--align-items-center l-flex--justify-content-flex-end l-flex--gap-2' },
})
export class Paginador {
  readonly total = input.required<number>();
  readonly tamano = input(20);
  readonly pagina = model(0);

  protected readonly ultimaPagina = computed(() => Math.max(Math.ceil(this.total() / this.tamano()) - 1, 0));
  protected readonly texto = computed(() => {
    if (this.total() === 0) {
      return '0 de 0';
    }
    const primero = this.pagina() * this.tamano() + 1;
    const ultimo = Math.min(primero + this.tamano() - 1, this.total());
    return `${primero} – ${ultimo} de ${this.total()}`;
  });

  protected cambiar(cambio: number): void {
    this.pagina.update((pagina) => Math.min(Math.max(pagina + cambio, 0), this.ultimaPagina()));
  }
}
