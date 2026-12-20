import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Icono } from './icono';

@Component({
  imports: [Icono],
  template: `
    <hg-icono nombre="close" />
    <hg-icono class="c-icono--size-s" nombre="info" />
  `,
})
class Anfitrion {}

describe('Icono', () => {
  function crear() {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.detectChanges();
    const iconos = fixture.nativeElement.querySelectorAll('hg-icono') as NodeListOf<HTMLElement>;
    return { primero: iconos[0], segundo: iconos[1] };
  }

  it('el host aporta c-icono y conserva las clases que escribe quien lo usa', () => {
    const { primero, segundo } = crear();
    expect(primero.classList.contains('c-icono')).toBe(true);
    expect(segundo.classList.contains('c-icono')).toBe(true);
    expect(segundo.classList.contains('c-icono--size-s')).toBe(true);
  });

  it('pinta el trazo del nombre recibido', () => {
    const { primero } = crear();
    expect(primero.querySelector('path')?.getAttribute('d')).toBe('M6 6l12 12M18 6L6 18');
  });
});
