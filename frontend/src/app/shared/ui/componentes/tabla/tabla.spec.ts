import { httpResource, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Columna } from '../columna/columna';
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
  readonly recurso = httpResource<Fila[] | { content: Fila[] }>(() => `/filas/${this.pagina()}`);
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

  async function responder(datos: Fila[] | { content: Fila[] }) {
    http.expectOne(`/filas/${component.pagina()}`).flush(datos);
    await fixture.whenStable();
  }

  function textos(selector: string): string[] {
    const elementos: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll(selector));
    return elementos.map((elemento) => elemento.textContent!.trim());
  }

  it('solo tiene las columnas pedidas, sin «Acciones»', async () => {
    await responder(filas);

    expect(textos('th')).toEqual(['Código', 'Comunidad']);
    expect(textos('tbody td')).toEqual(['01', 'Andalucía', '02', 'Aragón']);
    expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeNull();
  });

  it('pulsar la fila emite una vez con la fila', async () => {
    await responder(filas);

    fixture.nativeElement.querySelectorAll('tbody tr')[1].querySelector('td').click();
    expect(component.pulsadas).toEqual([filas[1]]);
  });

  it('pulsar el botón de la columna principal emite una sola vez', async () => {
    await responder(filas);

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
    await responder(filas);

    expect(textos('.c-tabla__fila--cuerpo')).toHaveLength(2);
    expect(textos('.c-tabla__fila--relleno')).toHaveLength(3);
  });

  it('pinta las filas de una página', async () => {
    await responder({ content: filas });

    expect(textos('tbody .c-enlace')).toEqual(['Andalucía', 'Aragón']);
  });

  it('mientras carga otra página siguen las filas anteriores', async () => {
    await responder({ content: [filas[0]] });

    component.pagina.set(1);
    fixture.detectChanges();
    expect(textos('tbody .c-enlace')).toEqual(['Andalucía']);

    await responder({ content: [filas[1]] });
    expect(textos('tbody .c-enlace')).toEqual(['Aragón']);
  });
});
