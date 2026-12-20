import { computed, effect, Signal, signal, WritableSignal } from '@angular/core';

interface RecursoPaginado {
  hasValue(): boolean;
  value(): { data: unknown[]; pagination?: { totalElements: number } } | undefined;
}

// Su effect debe crearse antes que el de hg-tabla (contexto de creación del componente, antes de sus hijos) para que la tabla no guarde la lista vacía al borrar el último elemento de una página (ADR-04).
export function totalPaginado(recurso: RecursoPaginado, pagina: WritableSignal<number>): Signal<number> {
  const total = signal(0);
  effect(() => {
    if (!recurso.hasValue()) return;
    const datos = recurso.value();
    if (datos === undefined) return;
    total.set(datos.pagination?.totalElements ?? datos.data.length);
    if (datos.data.length === 0 && pagina() > 0) {
      pagina.update((actual) => actual - 1);
    }
  });
  return total.asReadonly();
}

// Solo con más de una página, para que la última mida como las demás y el paginador no suba.
export function filasMinimasDe(total: Signal<number>, tamano: number): Signal<number> {
  return computed(() => (total() > tamano ? tamano : 0));
}
