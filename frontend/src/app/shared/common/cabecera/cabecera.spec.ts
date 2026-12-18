import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Cabecera } from './cabecera';

describe('Cabecera', () => {
  let component: Cabecera;
  let fixture: ComponentFixture<Cabecera>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cabecera],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Cabecera);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('el logo es un enlace con nombre que lleva a la raíz', () => {
    const enlace: HTMLAnchorElement = fixture.nativeElement.querySelector('a.c-cabecera__marca');

    expect(enlace.getAttribute('href')).toBe('/');
    expect(enlace.getAttribute('aria-label')).toBe('Hermanos García, ir al inicio');
  });
});
