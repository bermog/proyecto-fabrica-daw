import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { filasMinimasDe, totalPaginado } from './paginacion';

type Datos = { data: unknown[]; pagination?: { totalElements: number } };

// Recurso a mano como el real: al cambiar de página no tiene datos hasta que llegan los nuevos.
function recurso(pagina = signal(0)) {
  const datos = signal<Datos | undefined>(undefined);
  const deLaPagina = signal(pagina());
  return {
    datos,
    pagina,
    llegan: (nuevos: Datos) => {
      deLaPagina.set(pagina());
      datos.set(nuevos);
    },
    hasValue: () => datos() !== undefined && deLaPagina() === pagina(),
    value: () => (deLaPagina() === pagina() ? datos() : undefined),
  };
}

describe('paginacion', () => {
  const crear = (r: ReturnType<typeof recurso>, pagina = signal(0)) =>
    runInInjectionContext(TestBed.inject(Injector), () => ({ total: totalPaginado(r, pagina), pagina }));

  describe('totalPaginado', () => {
    it('vale 0 hasta que llegan datos y después el total de la API', async () => {
      const r = recurso();
      const { total } = crear(r);
      TestBed.tick();
      expect(total()).toBe(0);

      r.datos.set({ data: [{}], pagination: { totalElements: 81 } });
      TestBed.tick();
      expect(total()).toBe(81);
    });

    it('sin paginación, el total es el número de filas', () => {
      const r = recurso();
      const { total } = crear(r);

      r.datos.set({ data: [{}, {}] });
      TestBed.tick();

      expect(total()).toBe(2);
    });

    it('mientras llega otra página conserva el total anterior', () => {
      const r = recurso();
      const { total } = crear(r);
      r.datos.set({ data: [{}], pagination: { totalElements: 81 } });
      TestBed.tick();

      r.datos.set(undefined);
      TestBed.tick();

      expect(total()).toBe(81);
    });

    it('si llega vacía una página que no es la primera, vuelve a la anterior', () => {
      const pagina = signal(3);
      const r = recurso(pagina);
      crear(r, pagina);

      r.llegan({ data: [], pagination: { totalElements: 30 } });
      TestBed.tick();

      expect(pagina()).toBe(2);
    });

    it('una página vacía que es la primera no cambia de página', () => {
      const r = recurso();
      const { pagina, total } = crear(r);

      r.llegan({ data: [], pagination: { totalElements: 0 } });
      TestBed.tick();

      expect(pagina()).toBe(0);
      expect(total()).toBe(0);
    });
  });

  describe('filasMinimasDe', () => {
    it('con una sola página vale 0 y con más, el tamaño de página', () => {
      const total = signal(8);
      const filas = runInInjectionContext(TestBed.inject(Injector), () => filasMinimasDe(total, 8));
      expect(filas()).toBe(0);

      total.set(9);
      expect(filas()).toBe(8);
    });
  });
});
