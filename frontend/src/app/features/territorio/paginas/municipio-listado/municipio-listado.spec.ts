import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MunicipioDialogoService } from '../../dialogos/municipio/municipio-dialogo-service';
import { MunicipioListado } from './municipio-listado';

const URL = (pagina: number) => `/api/municipios?page=${pagina}&size=10`;
const pagina = (content: object[], total: number) => ({ content, page: { size: 8, number: 0, totalElements: total, totalPages: 2 } });
const comunidades = [{ id: 2, codigo: '02', nombre: 'Aragón' }];
const provincias = [{ id: 22, codigo: '22', nombre: 'Huesca', comunidadId: 2 }];
const abiego = { id: 1, codigo: '22001', nombre: 'Abiego', provinciaId: 22 };

describe('MunicipioListado', () => {
  let fixture: ComponentFixture<MunicipioListado>;
  let http: HttpTestingController;
  let dialogo: { abrir: ReturnType<typeof vi.fn> };
  const html = () => fixture.nativeElement as HTMLElement;
  const actualizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    dialogo = { abrir: vi.fn(() => of(undefined)) };
    await TestBed.configureTestingModule({
      imports: [MunicipioListado],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: MunicipioDialogoService, useValue: dialogo }],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MunicipioListado);
    fixture.detectChanges();
  });

  async function cargar(municipios = pagina([abiego], 20)) {
    http.expectOne(URL(0)).flush(municipios);
    http.expectOne('/api/provincias').flush(provincias);
    http.expectOne('/api/comunidades').flush(comunidades);
    await actualizar();
  }

  it('las columnas son «Código», «Municipio», «Provincia» y «Comunidad»', async () => {
    await cargar();
    expect(Array.from(html().querySelectorAll('th')).map((th) => th.textContent!.trim())).toEqual(['Código', 'Municipio', 'Provincia', 'Comunidad autónoma']);
  });

  it('enseña la provincia y la comunidad de cada municipio, sin una petición por fila', async () => {
    await cargar();
    const fila = Array.from(html().querySelectorAll('tbody tr')[0].querySelectorAll('td')).map((td) => td.textContent!.trim());
    expect(fila).toEqual(['22001', 'Abiego', 'Huesca', 'Aragón']);
    http.verify();
  });

  it('pagina en el servidor y el paginador cuenta con el total', async () => {
    await cargar();
    expect(html().querySelector('hg-paginador')!.textContent).toContain('1 – 10 de 20');

    html().querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    // Mientras llega la página siguiente se siguen viendo las filas anteriores y el total no baja a 0
    expect(html().querySelector('tbody')!.textContent).toContain('Abiego');
    expect(html().querySelector('hg-paginador')!.textContent).toContain('de 20');
    http.expectOne(URL(1)).flush(pagina([{ ...abiego, id: 2, codigo: '22002', nombre: 'Ainsa' }], 20));
    await actualizar();
    expect(html().querySelector('tbody')!.textContent).toContain('Ainsa');
  });

  it('la tabla ya emite el orden a la página, que lo guarda sin mandarlo a la API', async () => {
    await cargar();
    const pagina_ = fixture.componentInstance as unknown as { orden: { set(o: unknown): void; (): unknown } };
    pagina_.orden.set({ campo: 'nombre', sentido: 'asc' });
    await actualizar();
    // Sin conexión con la API (T21): no se pide nada nuevo
    http.expectNone((r) => r.url.startsWith('/api/municipios'));
  });

  it('pulsar una fila abre el municipio con su provincia editable y «Añadir municipio» uno nuevo', async () => {
    await cargar();
    html().querySelector<HTMLElement>('tbody tr')!.click();
    expect(dialogo.abrir.mock.calls[0][0].municipio.nombre).toBe('Abiego');
    await new Promise((resolver) => setTimeout(resolver));
    http.expectOne(URL(0)).flush(pagina([abiego], 20));
    await actualizar();

    Array.from(html().querySelectorAll('button')).find((b) => b.textContent!.trim() === 'Añadir municipio')!.click();
    expect(dialogo.abrir).toHaveBeenLastCalledWith({ municipio: undefined });
    await new Promise((resolver) => setTimeout(resolver));
    http.expectOne(URL(0)).flush(pagina([abiego], 20));
  });
});
