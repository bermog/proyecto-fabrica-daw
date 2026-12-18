import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MensajeVista, Mensajes } from './mensajes';

@Component({
  imports: [Mensajes],
  template: `<hg-mensajes [(mensajes)]="mensajes" />`,
})
class Prueba {
  readonly mensajes = signal<MensajeVista[]>([]);
}

describe('Mensajes', () => {
  let fixture: ComponentFixture<Prueba>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Prueba);
    await fixture.whenStable();
  });

  async function poner(mensajes: MensajeVista[]) {
    fixture.componentInstance.mensajes.set(mensajes);
    await fixture.whenStable();
  }

  it('vacío no pinta nada', () => {
    expect(el().querySelector('.c-mensajes')).toBeNull();
    expect(el().textContent?.trim()).toBe('');
  });

  it('enseña un listado con un icono por mensaje', async () => {
    await poner([
      { campo: 'nombre', mensaje: 'El nombre es obligatorio', tipo: 'error' },
      { campo: null, mensaje: 'Te quedan 5', tipo: 'info' },
    ]);
    const items = el().querySelectorAll('li');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('El nombre es obligatorio');
    expect(items[1].querySelector('hg-icono')).not.toBeNull();
  });

  it('el panel toma el tipo más grave', async () => {
    await poner([{ campo: null, mensaje: 'a', tipo: 'info' }]);
    expect(el().querySelector('.c-mensajes--info')).not.toBeNull();
    await poner([
      { campo: null, mensaje: 'a', tipo: 'info' },
      { campo: null, mensaje: 'b', tipo: 'warning' },
    ]);
    expect(el().querySelector('.c-mensajes--warning')).not.toBeNull();
    await poner([{ campo: null, mensaje: 'c', tipo: 'error' }]);
    expect(el().querySelector('.c-mensajes--error')).not.toBeNull();
  });

  it('la × vacía la lista y el panel desaparece', async () => {
    await poner([{ campo: null, mensaje: 'Error', tipo: 'error' }]);
    el().querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.mensajes()).toEqual([]);
    expect(el().querySelector('.c-mensajes')).toBeNull();
  });
});
