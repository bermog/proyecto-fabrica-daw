import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ComunidadDialogoService } from '../../dialogos/comunidad/comunidad-dialogo-service';
import { ComunidadListado } from './comunidad-listado';

describe('ComunidadListado', () => {
  let component: ComunidadListado;
  let fixture: ComponentFixture<ComunidadListado>;
  let dialogo: { abrir: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    dialogo = { abrir: vi.fn(() => of(undefined)) };
    await TestBed.configureTestingModule({
      imports: [ComunidadListado],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ComunidadDialogoService, useValue: dialogo },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ComunidadListado);
    component = fixture.componentInstance;
    // Sin whenStable(): la petición del listado queda pendiente y no terminaría.
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('enseña el botón «Añadir comunidad» y abre el formulario de alta al pulsarlo', () => {
    // Sin implementación: jsdom no tiene showModal() y no hace falta abrir el diálogo.
    const abrir = vi
      .spyOn(component as unknown as { nuevaComunidad: () => void }, 'nuevaComunidad')
      .mockImplementation(() => undefined);
    fixture.detectChanges();
    const boton: HTMLElement = fixture.nativeElement.querySelector('button');
    expect(boton.textContent).toContain('Añadir comunidad');
    boton.click();
    expect(abrir).toHaveBeenCalledOnce();
  });

  it('las columnas son «Código» y «Comunidad»', async () => {
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/comunidades').flush([]);
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();

    const cabeceras: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('th'));
    expect(cabeceras.map((th) => th.textContent!.trim())).toEqual(['Código', 'Comunidad']);
  });

  it('al pulsar una fila abre el diálogo con esa comunidad y, al cerrarse, vuelve a pedir el listado', async () => {
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    const aragon = { codigo: '02', nombre: 'Aragón' };
    http.expectOne('/api/comunidades').flush([aragon]);
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('tbody tr').click();
    expect(dialogo.abrir).toHaveBeenCalledWith(aragon);
    await new Promise((resolver) => setTimeout(resolver));
    http.expectOne('/api/comunidades').flush([aragon]);
  });
});
