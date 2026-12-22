import { httpResource, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Columna } from '../columna/columna';
import { Orden } from './orden';
import { Tabla } from './tabla';

interface Fila {
  codigo: string;
  nombre: string;
}

@Component({
  imports: [Tabla, Columna],
  template: `
    <hg-tabla [filas]="recurso" [filasMinimas]="filasMinimas()" (enlace)="pulsadas.push($event)">
      <hg-columna campo="codigo" titulo="Código" />
      <hg-columna campo="nombre" titulo="Comunidad" click="true" />
    </hg-tabla>
  `,
})
class Prueba {
  readonly pagina = signal(0);
  readonly recurso = httpResource<{ data: Fila[]; pagination?: { totalElements: number } }>(() => `/filas/${this.pagina()}`);
  readonly pulsadas: Fila[] = [];
  readonly filasMinimas = signal(0);
}

describe('Tabla', () => {
  let component: Prueba;
  let fixture: ComponentFixture<Prueba>;
  let http: HttpTestingController;
  const filas: Fila[] = [
    { codigo: '01', nombre: 'Andalucía' },
    { codigo: '02', nombre: 'Aragón' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    fixture = TestBed.createComponent(Prueba);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    // Sin whenStable: con la petición pendiente no terminaría.
    fixture.detectChanges();
  });

  async function responder(datos: { data: Fila[]; pagination?: { totalElements: number } }) {
    http.expectOne(`/filas/${component.pagina()}`).flush(datos);
    await fixture.whenStable();
  }

  function textos(selector: string): string[] {
    const elementos: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll(selector));
    return elementos.map((elemento) => elemento.textContent!.trim());
  }

  it('solo tiene las columnas pedidas, sin «Acciones»', async () => {
    await responder({ data: filas });

    expect(textos('th')).toEqual(['Código', 'Comunidad']);
    expect(textos('tbody td')).toEqual(['01', 'Andalucía', '02', 'Aragón']);
    expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeNull();
  });

  it('pulsar la fila emite una vez con la fila', async () => {
    await responder({ data: filas });

    fixture.nativeElement.querySelectorAll('tbody tr')[1].querySelector('td').click();
    expect(component.pulsadas).toEqual([filas[1]]);
  });

  it('pulsar el botón de la columna principal emite una sola vez', async () => {
    await responder({ data: filas });

    fixture.nativeElement.querySelector('tbody .c-enlace').click();
    expect(component.pulsadas).toEqual([filas[0]]);
  });

  it('mientras no llega ningún dato dice «Cargando…»', () => {
    expect(textos('p')).toEqual(['Cargando…']);
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('si la petición falla dice el error', async () => {
    http.expectOne('/filas/0').flush('', { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(textos('p')).toEqual(['No se han podido cargar los datos']);
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('rellena con filas invisibles hasta filasMinimas', async () => {
    component.filasMinimas.set(5);
    await responder({ data: filas });

    expect(textos('.c-tabla__fila--cuerpo')).toHaveLength(2);
    expect(textos('.c-tabla__fila--relleno')).toHaveLength(3);
  });

  it('pinta las filas de una página', async () => {
    await responder({ data: filas, pagination: { totalElements: 2 } });

    expect(textos('tbody .c-enlace')).toEqual(['Andalucía', 'Aragón']);
  });

  it('mientras carga otra página siguen las filas anteriores', async () => {
    await responder({ data: [filas[0]], pagination: { totalElements: 2 } });

    component.pagina.set(1);
    fixture.detectChanges();
    expect(textos('tbody .c-enlace')).toEqual(['Andalucía']);

    await responder({ data: [filas[1]], pagination: { totalElements: 2 } });
    expect(textos('tbody .c-enlace')).toEqual(['Aragón']);
  });
});

// Filas que no vienen de un httpResource sino de un cálculo (por ejemplo, ordenadas en el navegador)
@Component({
  imports: [Tabla, Columna],
  template: `
    <hg-tabla [filas]="fuente" [(orden)]="orden">
      <hg-columna campo="codigo" titulo="Código" ordenable />
      <hg-columna campo="nombre" titulo="Nombre" ordenable click="true" />
      <hg-columna campo="comunidad" titulo="Comunidad" />
    </hg-tabla>
  `,
})
class PruebaOrden {
  readonly datos = signal<{ data: (Fila & { comunidad: string })[] } | undefined>(undefined);
  readonly fallo = signal(false);
  readonly orden = signal<Orden | null>(null);
  readonly fuente = {
    hasValue: () => this.datos() !== undefined,
    value: () => this.datos(),
    error: () => this.fallo(),
  };
}

describe('Tabla (fuente calculada y orden)', () => {
  let fixture: ComponentFixture<PruebaOrden>;
  const html = () => fixture.nativeElement as HTMLElement;
  const cabecera = (i: number) => html().querySelectorAll('th')[i];

  beforeEach(async () => {
    fixture = TestBed.createComponent(PruebaOrden);
    await fixture.whenStable();
  });

  it('acepta filas calculadas: «Cargando…» hasta que hay datos y luego las pinta', async () => {
    expect(html().textContent).toContain('Cargando…');
    fixture.componentInstance.datos.set({ data: [{ codigo: '39', nombre: 'Cantabria', comunidad: 'Cantabria' }] });
    await fixture.whenStable();
    expect(html().querySelector('tbody')!.textContent).toContain('Cantabria');
  });

  it('si la fuente tiene error, dice el error', async () => {
    fixture.componentInstance.fallo.set(true);
    await fixture.whenStable();
    expect(html().textContent).toContain('No se han podido cargar los datos');
  });

  describe('orden', () => {
    beforeEach(async () => {
      fixture.componentInstance.datos.set({ data: [{ codigo: '39', nombre: 'Cantabria', comunidad: 'Cantabria' }] });
      await fixture.whenStable();
    });

    it('solo las columnas ordenables llevan botón y aria-sort', () => {
      expect(cabecera(0).querySelector('button')).not.toBeNull();
      expect(cabecera(2).querySelector('button')).toBeNull();
      expect(cabecera(0).getAttribute('aria-sort')).toBe('none');
      expect(cabecera(2).getAttribute('aria-sort')).toBeNull();
    });

    it('pulsar la cabecera emite ascendente, luego descendente y luego sin orden', async () => {
      const boton = cabecera(1).querySelector('button')!;
      boton.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.orden()).toEqual({ campo: 'nombre', sentido: 'asc' });
      expect(cabecera(1).getAttribute('aria-sort')).toBe('ascending');

      boton.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.orden()).toEqual({ campo: 'nombre', sentido: 'desc' });
      expect(cabecera(1).getAttribute('aria-sort')).toBe('descending');

      boton.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.orden()).toBeNull();
    });

    it('ordenar por otra columna empieza en ascendente', async () => {
      cabecera(1).querySelector('button')!.click();
      await fixture.whenStable();
      cabecera(0).querySelector('button')!.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.orden()).toEqual({ campo: 'codigo', sentido: 'asc' });
      expect(cabecera(1).getAttribute('aria-sort')).toBe('none');
    });
  });
});

@Component({
  imports: [Tabla, Columna],
  template: `
    <hg-tabla [filas]="fuente" [(orden)]="orden">
      <hg-columna campo="nombre" titulo="Provincia" />
      <hg-columna campo="comunidad.nombre" titulo="Comunidad" ordenable />
    </hg-tabla>
  `,
})
class PruebaCampoDelPadre {
  readonly orden = signal<Orden | null>(null);
  readonly fuente = {
    hasValue: () => true,
    value: () => ({ data: [{ nombre: 'Huesca', comunidad: { nombre: 'Aragón' } }] }),
    error: () => undefined,
  };
}

describe('Tabla (campo del padre)', () => {
  it('pinta el campo del padre y emite su ruta entera al ordenar', async () => {
    const fixture = TestBed.createComponent(PruebaCampoDelPadre);
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelectorAll('tbody td')[1].textContent!.trim()).toBe('Aragón');

    html.querySelector<HTMLElement>('th button')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.orden()).toEqual({ campo: 'comunidad.nombre', sentido: 'asc' });
    expect(html.querySelectorAll('th')[1].getAttribute('aria-sort')).toBe('ascending');
  });
});
