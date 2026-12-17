import { Component, viewChildren } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Columna } from './columna';

@Component({
  imports: [Columna],
  template: `
    <hg-columna campo="codigo" titulo="Código" />
    <hg-columna campo="nombre" titulo="Comunidad" click="true" />
  `,
})
class Prueba {
  readonly columnas = viewChildren(Columna);
}

describe('Columna', () => {
  it('click="true" llega como true y sin él es false', async () => {
    const fixture = TestBed.createComponent(Prueba);
    await fixture.whenStable();

    const [codigo, nombre] = fixture.componentInstance.columnas();
    expect(codigo.click()).toBe(false);
    expect(nombre.click()).toBe(true);
  });
});
