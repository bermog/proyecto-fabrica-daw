import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MenuLateral } from './menu-lateral';

describe('MenuLateral', () => {
  let component: MenuLateral;
  let fixture: ComponentFixture<MenuLateral>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuLateral],
      providers: [
        provideRouter([
          { path: 'diseno', children: [] },
          { path: 'territorios', redirectTo: 'territorios/comunidades' },
          { path: 'territorios/comunidades', children: [] },
          { path: 'territorios/provincias', children: [] },
        ]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuLateral);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('despliega, lleva a la guía y luego pliega el grupo Diseño', async () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('#menu-diseno a').length).toBe(0);
    el.querySelector<HTMLButtonElement>('button[aria-controls="menu-diseno"]')!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('#menu-diseno a').length).toBe(13);
    expect(TestBed.inject(Router).url).toBe('/diseno');
    el.querySelector<HTMLButtonElement>('button[aria-controls="menu-diseno"]')!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('#menu-diseno a').length).toBe(0);
  });

  it('Territorios es un grupo desplegable con Comunidades, Provincias y Municipios al mismo nivel', async () => {
    const el: HTMLElement = fixture.nativeElement;
    const grupo = () => el.querySelector<HTMLButtonElement>('button[aria-controls="menu-territorios"]')!;
    expect(el.querySelectorAll('#menu-territorios a').length).toBe(0);

    grupo().click();
    await fixture.whenStable();

    const enlaces = Array.from(el.querySelectorAll<HTMLAnchorElement>('#menu-territorios a'));
    expect(enlaces.map((a) => a.textContent!.trim())).toEqual(['Comunidades', 'Provincias', 'Municipios']);
    expect(enlaces.map((a) => a.getAttribute('href'))).toEqual([
      '/territorios/comunidades',
      '/territorios/provincias',
      '/territorios/municipios',
    ]);
    expect(TestBed.inject(Router).url).toBe('/territorios/comunidades');
    expect(grupo().getAttribute('aria-expanded')).toBe('true');
  });

  it('los dos grupos se despliegan por separado', async () => {
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLButtonElement>('button[aria-controls="menu-territorios"]')!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('#menu-diseno a').length).toBe(0);
    expect(el.querySelectorAll('#menu-territorios a').length).toBe(3);
  });
});
