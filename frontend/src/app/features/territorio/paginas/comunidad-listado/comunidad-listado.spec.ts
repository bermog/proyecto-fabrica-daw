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

  it('«Añadir comunidad autónoma» abre el diálogo de una comunidad nueva y, al cerrarse, vuelve a pedir el listado', async () => {
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/comunidades').flush({ data: [] });
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();

    const boton: HTMLElement = fixture.nativeElement.querySelector('button');
    expect(boton.textContent).toContain('Añadir comunidad autónoma');
    boton.click();
    expect(dialogo.abrir).toHaveBeenCalledWith({ comunidad: undefined });
    await new Promise((resolver) => setTimeout(resolver));
    http.expectOne('/api/comunidades').flush({ data: [] });
  });

  it('las columnas son «Código» y «Comunidad»', async () => {
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/comunidades').flush({ data: [] });
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();

    const cabeceras: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('th'));
    expect(cabeceras.map((th) => th.textContent!.trim())).toEqual(['Código', 'Comunidad autónoma']);
  });

  it('al pulsar una fila abre el diálogo con esa comunidad y, al cerrarse, vuelve a pedir el listado', async () => {
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    const aragon = { id: 2, codigo: '02', nombre: 'Aragón' };
    http.expectOne('/api/comunidades').flush({ data: [aragon] });
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('tbody tr').click();
    expect(dialogo.abrir).toHaveBeenCalledWith({ comunidad: aragon });
    await new Promise((resolver) => setTimeout(resolver));
    http.expectOne('/api/comunidades').flush({ data: [aragon] });
  });

  describe('orden en el navegador', () => {
    const comunidades = [
      { id: 6, codigo: '06', nombre: 'Cantabria' },
      { id: 1, codigo: '01', nombre: 'Andalucía' },
      { id: 2, codigo: '02', nombre: 'Aragón' },
    ];
    const nombres = () => Array.from(fixture.nativeElement.querySelectorAll('tbody .c-enlace')).map((e) => (e as HTMLElement).textContent!.trim());
    const actualizar = async () => {
      await new Promise((resolver) => setTimeout(resolver));
      fixture.detectChanges();
    };

    beforeEach(async () => {
      fixture.detectChanges();
      TestBed.inject(HttpTestingController).expectOne('/api/comunidades').flush({ data: comunidades });
      await actualizar();
    });

    it('la cabecera ordena en los dos sentidos', async () => {
      const cabecera = () => fixture.nativeElement.querySelectorAll('th')[1].querySelector('button') as HTMLButtonElement;
      cabecera().click();
      await actualizar();
      expect(nombres()).toEqual(['Andalucía', 'Aragón', 'Cantabria']);
      cabecera().click();
      await actualizar();
      expect(nombres()).toEqual(['Cantabria', 'Aragón', 'Andalucía']);
    });
  });
});
