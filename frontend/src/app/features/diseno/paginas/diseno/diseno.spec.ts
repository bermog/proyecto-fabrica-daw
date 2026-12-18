import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Diseno } from './diseno';

describe('Diseno', () => {
  let fixture: ComponentFixture<Diseno>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Diseno],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Diseno);
    fixture.detectChanges();
  });

  it('muestra la guía entera en un iframe', () => {
    const marco: HTMLIFrameElement = fixture.nativeElement.querySelector('iframe.c-marco');
    expect(marco.getAttribute('src')).toBe('guia-estilos-documento.html?embebida');
  });
});
