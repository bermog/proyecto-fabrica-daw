import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Boton } from './boton';

@Component({
  imports: [Boton],
  template: `
    <button hgBoton class="c-boton--size-m c-boton--importancia-primaria l-extremo__area-derecha" (click)="clics = clics + 1">Guardar</button>
    <button hgBoton id="enviar" tipo="submit" [disabled]="apagado()" aria-label="Cerrar" title="Cerrar">X</button>
  `,
})
class Anfitrion {
  clics = 0;
  readonly apagado = signal(false);
}

describe('Boton', () => {
  function crear() {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.detectChanges();
    const botones = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    return { fixture, primero: botones[0], segundo: botones[1] };
  }

  it('el host aporta c-boton y conserva las clases que escribe quien lo usa', () => {
    const { primero } = crear();
    for (const clase of ['c-boton', 'c-boton--size-m', 'c-boton--importancia-primaria', 'l-extremo__area-derecha']) {
      expect(primero.classList.contains(clase)).toBe(true);
    }
  });

  it('coloca el icono y el texto con el layout l-flex', () => {
    const { primero } = crear();
    expect(primero.classList.contains('l-flex')).toBe(true);
    expect(primero.classList.contains('l-flex--gap-2')).toBe(true);
  });

  it('es type="button" por defecto y respeta submit', () => {
    const { primero, segundo } = crear();
    expect(primero.type).toBe('button');
    expect(segundo.type).toBe('submit');
  });

  it('aria-label y title los escribe quien lo usa', () => {
    const { segundo } = crear();
    expect(segundo.getAttribute('aria-label')).toBe('Cerrar');
    expect(segundo.title).toBe('Cerrar');
  });

  it('disabled nativo desactiva el button', () => {
    const { fixture, segundo } = crear();
    fixture.componentInstance.apagado.set(true);
    fixture.detectChanges();
    expect(segundo.disabled).toBe(true);
  });

  it('el clic en el botón llega a (click)', () => {
    const { fixture, primero } = crear();
    primero.click();
    expect(fixture.componentInstance.clics).toBe(1);
  });
});
