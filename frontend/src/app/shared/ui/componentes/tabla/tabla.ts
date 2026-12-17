import { Component, contentChildren, effect, input, output, Resource, signal } from '@angular/core';
import { Columna } from '../columna/columna';

// De una página solo hace falta su lista. shared/ui no puede usar el tipo de api/.
interface Pagina<T> {
  content: T[];
}

@Component({
  selector: 'hg-tabla',
  templateUrl: './tabla.html',
})
export class Tabla<T> {
  // El recurso entero, de una lista o de una página.
  readonly filas = input.required<Resource<T[] | Pagina<T> | undefined>>();
  // En un listado por páginas, las filas que tiene una página llena: con menos, se rellena con filas
  // invisibles para que la tabla mida lo mismo y lo de debajo no se mueva.
  readonly filasMinimas = input(0);
  readonly columnas = contentChildren(Columna);

  // Se emite al pulsar en cualquier parte de la fila, una sola vez, con la fila.
  readonly enlace = output<T>();

  protected readonly ultimasFilas = signal<T[] | undefined>(undefined);

  // Mientras llega otra página el recurso no tiene datos y se siguen viendo las filas anteriores (ADR-04).
  private readonly guardarFilas = effect(() => {
    const recurso = this.filas();
    if (recurso.hasValue()) {
      this.ultimasFilas.set(this.leerFilas(recurso.value()));
    }
  });

  protected hayError(): boolean {
    return this.filas().error() !== undefined;
  }

  // Todavía no ha llegado ningún dato.
  protected cargando(): boolean {
    return this.ultimasFilas() === undefined;
  }

  protected valor(fila: T, columna: Columna) {
    return fila[columna.campo() as keyof T];
  }

  // Una posición por cada fila invisible que falta.
  protected relleno(): number[] {
    const faltan = this.filasMinimas() - (this.ultimasFilas()?.length ?? 0);
    return Array.from({ length: Math.max(faltan, 0) }, (_, i) => i);
  }

  private leerFilas(datos: T[] | Pagina<T>): T[] {
    if (Array.isArray(datos)) {
      return datos;
    }
    return datos.content;
  }
}
