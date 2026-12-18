import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dato } from './dato';

@Component({
  imports: [Dato],
  template: `<hg-dato etiqueta="Municipios" [valor]="valor()" />`,
})
class Prueba {
  readonly valor = signal<number | undefined>(785);
}

describe('Dato', () => {
  let fixture: ComponentFixture<Prueba>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Prueba);
    fixture.detectChanges();
  });

  it('enseña la etiqueta y el valor como texto', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.c-form__etiqueta')?.textContent).toBe('Municipios');
    expect(el.querySelector('.c-dato__valor')?.textContent?.trim()).toBe('785');
  });

  it('no es una caja de texto', () => {
    expect(fixture.nativeElement.querySelector('input, select, textarea')).toBeNull();
  });

  it('con un valor 0 enseña el 0, y sin valor, nada', () => {
    const valor = () => fixture.nativeElement.querySelector('.c-dato__valor').textContent.trim();
    fixture.componentInstance.valor.set(0);
    fixture.detectChanges();
    expect(valor()).toBe('0');

    fixture.componentInstance.valor.set(undefined);
    fixture.detectChanges();
    expect(valor()).toBe('');
  });
});
