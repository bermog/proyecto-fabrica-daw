import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MenuLateral } from './menu-lateral';

describe('MenuLateral', () => {
  let component: MenuLateral;
  let fixture: ComponentFixture<MenuLateral>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuLateral],
      providers: [provideRouter([{ path: 'diseno', children: [] }])],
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
});
