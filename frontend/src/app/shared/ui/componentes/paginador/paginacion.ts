import { computed, effect, Signal, signal, WritableSignal } from '@angular/core';

// De una página de la API solo hacen falta su lista y su total. shared/ui no puede usar el tipo de api/.
interface RecursoPaginado {
  hasValue(): boolean;
  value(): { content: unknown[]; page: { totalElements: number } } | undefined;
}

// El total de un listado por páginas, para el paginador. Se actualiza cuando llegan datos; mientras llega
// otra página el recurso no tiene datos y conserva el anterior (ADR-04).
// Si se borra el último elemento de una página que no es la primera, la página llega vacía y se vuelve a la
// anterior. Este effect se crea antes que el de hg-tabla, así que la tabla no llega a guardar esa lista vacía:
// hay que llamarlo en el contexto de creación del componente (un campo o el constructor), antes de sus hijos.
export function totalPaginado(recurso: RecursoPaginado, pagina: WritableSignal<number>): Signal<number> {
  const total = signal(0);
  effect(() => {
    if (!recurso.hasValue()) return;
    const datos = recurso.value();
    if (datos === undefined) return;
    total.set(datos.page.totalElements);
    if (datos.content.length === 0 && pagina() > 0) {
      pagina.update((actual) => actual - 1);
    }
  });
  return total.asReadonly();
}

// Las filas que tiene una página llena, para `filasMinimas` de hg-tabla: solo con más de una página, así la
// última mide como las demás y lo de debajo, como el paginador, no sube. Con una sola página, 0.
export function filasMinimasDe(total: Signal<number>, tamano: number): Signal<number> {
  return computed(() => (total() > tamano ? tamano : 0));
}
