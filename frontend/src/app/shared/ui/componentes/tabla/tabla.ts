import { Component, contentChildren, effect, input, model, output, signal } from '@angular/core';
import { Columna } from '../columna/columna';
import { Icono } from '../icono/icono';
import { Orden } from './orden';

// De una página solo hace falta su lista. shared/ui no puede usar el tipo de api/.
interface Pagina<T> {
  content: T[];
}

// De donde salen las filas: un httpResource entero (una lista o una página) o cualquier cosa que
// sepa decir si tiene datos, cuáles son y si ha fallado, como unas filas calculadas con varias peticiones.
export interface FuenteFilas<T> {
  hasValue(): boolean;
  value(): T[] | Pagina<T> | undefined;
  error(): unknown;
}

@Component({
  selector: 'hg-tabla',
  imports: [Icono],
  templateUrl: './tabla.html',
})
export class Tabla<T> {
  readonly filas = input.required<FuenteFilas<T>>();
  // En un listado por páginas, las filas que tiene una página llena: con menos, se rellena con filas
  // invisibles para que la tabla mida lo mismo y lo de debajo no se mueva.
  readonly filasMinimas = input(0);
  readonly columnas = contentChildren(Columna);

  // El orden elegido en la cabecera de una columna `ordenable`. La tabla no ordena: lo hace quien la usa.
  readonly orden = model<Orden | null>(null);

  // Se emite al pulsar en cualquier parte de la fila, una sola vez, con la fila.
  readonly enlace = output<T>();

  protected readonly ultimasFilas = signal<T[] | undefined>(undefined);

  // Mientras llega otra página el recurso no tiene datos y se siguen viendo las filas anteriores (ADR-04).
  private readonly recordarUltimasFilas = effect(() => {
    const recurso = this.filas();
    if (recurso.hasValue()) {
      const datos = recurso.value();
      if (datos !== undefined) {
        this.ultimasFilas.set(this.leerFilas(datos));
      }
    }
  });

  protected hayError(): boolean {
    return !!this.filas().error();
  }

  // Todavía no ha llegado ningún dato.
  protected cargando(): boolean {
    return this.ultimasFilas() === undefined;
  }

  protected valor(fila: T, columna: Columna) {
    return fila[columna.campo() as keyof T];
  }

  // Una posición por cada fila invisible que falta.
  protected filasDeRelleno(): number[] {
    const faltan = this.filasMinimas() - (this.ultimasFilas()?.length ?? 0);
    return Array.from({ length: Math.max(faltan, 0) }, (_, i) => i);
  }

  // Un clic en una columna ordenable: ascendente, luego descendente y luego sin orden.
  protected alternarOrden(columna: Columna): void {
    const actual = this.orden();
    if (actual?.campo !== columna.campo()) {
      this.orden.set({ campo: columna.campo(), sentido: 'asc' });
    } else if (actual.sentido === 'asc') {
      this.orden.set({ campo: columna.campo(), sentido: 'desc' });
    } else {
      this.orden.set(null);
    }
  }

  protected sentido(columna: Columna): 'asc' | 'desc' | null {
    const actual = this.orden();
    return actual?.campo === columna.campo() ? actual.sentido : null;
  }

  protected ariaSort(columna: Columna): 'ascending' | 'descending' | 'none' | null {
    if (!columna.ordenable()) {
      return null;
    }
    const sentido = this.sentido(columna);
    if (sentido === null) {
      return 'none';
    }
    return sentido === 'asc' ? 'ascending' : 'descending';
  }

  private leerFilas(datos: T[] | Pagina<T>): T[] {
    if (Array.isArray(datos)) {
      return datos;
    }
    return datos.content;
  }
}
