import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProvinciaDialogoService } from '../../dialogos/provincia/provincia-dialogo-service';
import { ProvinciaListado } from './provincia-listado';

const comunidades = [
  { id: 6, codigo: '06', nombre: 'Cantabria' },
  { id: 2, codigo: '02', nombre: 'Aragón' },
];
const provincias = [
  { id: 39, codigo: '39', nombre: 'Cantabria', comunidadId: 6 },
  { id: 22, codigo: '22', nombre: 'Huesca', comunidadId: 2 },
  { id: 44, codigo: '44', nombre: 'Teruel', comunidadId: 2 },
];

describe('ProvinciaListado', () => {
  let fixture: ComponentFixture<ProvinciaListado>;
  let http: HttpTestingController;
  let dialogo: { abrir: ReturnType<typeof vi.fn> };
  const html = () => fixture.nativeElement as HTMLElement;
  const actualizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();
  };
  const celdas = () => Array.from(html().querySelectorAll('tbody tr')).map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => td.textContent!.trim()));

  beforeEach(async () => {
    dialogo = { abrir: vi.fn(() => of(undefined)) };
    await TestBed.configureTestingModule({
      imports: [ProvinciaListado],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: ProvinciaDialogoService, useValue: dialogo }],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProvinciaListado);
    fixture.detectChanges();
  });

  async function cargar() {
    http.expectOne('/api/provincias').flush(provincias);
    http.expectOne('/api/comunidades').flush(comunidades);
    await actualizar();
  }

  it('las columnas son «Código», «Provincia» y «Comunidad»', async () => {
    await cargar();
    expect(Array.from(html().querySelectorAll('th')).map((th) => th.textContent!.trim())).toEqual(['Código', 'Provincia', 'Comunidad autónoma']);
  });

  it('enseña el nombre de la comunidad de cada provincia con una sola petición de cada lista', async () => {
    await cargar();
    expect(celdas()).toEqual([
      ['39', 'Cantabria', 'Cantabria'],
      ['22', 'Huesca', 'Aragón'],
      ['44', 'Teruel', 'Aragón'],
    ]);
    http.verify();
  });

  it('ordena por la columna de la comunidad', async () => {
    await cargar();
    html().querySelectorAll('th')[2].querySelector('button')!.click();
    await actualizar();
    expect(celdas().map((c) => c[2])).toEqual(['Aragón', 'Aragón', 'Cantabria']);
  });

  it('pulsar una fila abre su diálogo con la comunidad editable y, al cerrarse, vuelve a pedir las provincias', async () => {
    await cargar();
    html().querySelector<HTMLElement>('tbody tr')!.click();
    expect(dialogo.abrir.mock.calls[0][0].provincia.nombre).toBe('Cantabria');
    await new Promise((resolver) => setTimeout(resolver));
    http.expectOne('/api/provincias').flush(provincias);
  });

  it('«Añadir provincia» abre una provincia nueva', async () => {
    await cargar();
    const boton = Array.from(html().querySelectorAll('button')).find((b) => b.textContent!.trim() === 'Añadir provincia')!;
    boton.click();
    expect(dialogo.abrir).toHaveBeenCalledWith({ provincia: undefined });
    await new Promise((resolver) => setTimeout(resolver));
    http.expectOne('/api/provincias').flush(provincias);
  });

  describe('paginación', () => {
    // 20 provincias de una comunidad con 'P01'…'P20'
    const muchas = Array.from({ length: 20 }, (_, i) => ({ id: 100 + i, codigo: String(i + 1).padStart(2, '0'), nombre: `P${String(i + 1).padStart(2, '0')}`, comunidadId: 2 }));
    const cargarMuchas = async () => {
      http.expectOne('/api/provincias').flush(muchas);
      http.expectOne('/api/comunidades').flush(comunidades);
      await actualizar();
    };

    it('enseña 10 filas por página con el paginador, sin más peticiones', async () => {
      await cargarMuchas();
      expect(celdas().length).toBe(10);
      expect(html().querySelector('hg-paginador')!.textContent).toContain('1 – 10 de 20');

      html().querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
      await actualizar();
      expect(celdas()[0][1]).toBe('P11');
      http.verify();
    });

    it('al ordenar vuelve a la primera página', async () => {
      await cargarMuchas();
      html().querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
      await actualizar();

      html().querySelectorAll('th')[1].querySelector('button')!.click();
      await actualizar();
      expect(html().querySelector('hg-paginador')!.textContent).toContain('1 – 10 de 20');
    });
  });
});
