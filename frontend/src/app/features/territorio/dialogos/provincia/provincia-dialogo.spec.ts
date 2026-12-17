import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { AvisoService } from '../../../../shared/ui/dialogos/aviso/aviso-service';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MunicipioFormularioService } from '../municipio/municipio-formulario-service';
import { MunicipioDialogoService } from '../municipio/municipio-dialogo-service';
import { ProvinciaDialogo } from './provincia-dialogo';

const URL_MUNICIPIOS = '/api/provincias/2/municipios?page=0&size=8';
const pagina = (content: object[], total: number) => ({
  content,
  page: { size: 8, number: 0, totalElements: total, totalPages: 2 },
});
const albacete = { id: 1, codigo: '02001', nombre: 'Albacete', provinciaId: 2 };

describe('ProvinciaDialogo', () => {
  let fixture: ComponentFixture<ProvinciaDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Observable<unknown>; keydownEvents: () => Observable<unknown> };
  let confirmacion: { confirmar: ReturnType<typeof vi.fn>; descartarCambios: ReturnType<typeof vi.fn> };
  let municipioDialogo: { abrir: ReturnType<typeof vi.fn> };
  let municipioFormulario: { abrir: ReturnType<typeof vi.fn> };

  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;
  // No se usa whenStable: mientras haya peticiones pendientes no termina.
  const actualizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();
  };
  const escribir = async (indice: number, valor: string) => {
    const input = html.querySelectorAll<HTMLInputElement>('input, textarea')[indice];
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await actualizar();
  };

  beforeEach(async () => {
    ref = { close: vi.fn(), disableClose: false, backdropClick: () => EMPTY, keydownEvents: () => EMPTY };
    confirmacion = { confirmar: vi.fn(() => of(true)), descartarCambios: vi.fn(() => of(true)) };
    municipioDialogo = { abrir: vi.fn(() => of(undefined)) };
    municipioFormulario = { abrir: vi.fn(() => of(true)) };

    await TestBed.configureTestingModule({
      imports: [ProvinciaDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: { id: 2, codigo: '02', nombre: 'Albacete', comunidadId: 8 } },
        { provide: MatDialogRef, useValue: ref },
        { provide: AvisoService, useValue: { mostrar: vi.fn() } },
        { provide: ConfirmacionService, useValue: confirmacion },
        { provide: MunicipioDialogoService, useValue: municipioDialogo },
        { provide: MunicipioFormularioService, useValue: municipioFormulario },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProvinciaDialogo);
    html = fixture.nativeElement;
    await actualizar();
  });

  it('enseña sus campos, la lista de comunidades, el número de municipios y la tabla', async () => {
    http.expectOne('/api/comunidades').flush([
      { id: 8, codigo: '08', nombre: 'Castilla-La Mancha' },
      { id: 1, codigo: '01', nombre: 'Andalucía' },
    ]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 25));
    await actualizar();

    const inputs = html.querySelectorAll<HTMLInputElement>('input, textarea');
    expect((html.querySelector('.c-dialogo__titulo-campo') as HTMLInputElement).value).toContain('Albacete');
    expect(inputs[1].value).toBe('02');
    expect(inputs[0].value).toBe('Albacete');
    expect(html.querySelectorAll('select option').length).toBe(3);
    expect(html.querySelector('select')?.selectedOptions[0].textContent?.trim()).toBe('Castilla-La Mancha');
    expect(html.querySelector<HTMLInputElement>('[hgFormularioDatos] input')?.value).toBe('25');
    expect(html.querySelector('tbody')?.textContent).toContain('Albacete');
  });

  it('con un solo municipio, el título de la lista va en singular', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
    await actualizar();

    expect(html.querySelector('h3')?.textContent?.trim()).toBe('Municipio');
  });

  it('al guardar envía el código, el nombre y la comunidad, y sigue usando el id', async () => {
    http.expectOne('/api/comunidades').flush([{ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' }]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await escribir(1, '03');
    await escribir(0, 'Nueva');
    boton('Guardar').click();

    const put = http.expectOne('/api/provincias/2');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ codigo: '03', nombre: 'Nueva', comunidadId: 8 });
    put.flush({ id: 2, codigo: '03', nombre: 'Nueva', comunidadId: 8 });
    await actualizar();
    expect((html.querySelector('.c-dialogo__titulo-campo') as HTMLInputElement).value).toContain('Nueva');
    // La lista sigue marcando la comunidad, aunque la API devuelve su id como número
    expect(html.querySelector('select')?.selectedOptions[0].textContent?.trim()).toBe('Castilla-La Mancha');
    expect(boton('Guardar').disabled).toBe(true);

    boton('Borrar provincia').click();
    await actualizar();
    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar provincia',
      mensaje: '¿Borrar la provincia "Nueva"?',
      textoBoton: 'Borrar',
    });
    const delete_ = http.expectOne('/api/provincias/2');
    expect(delete_.request.method).toBe('DELETE');
    delete_.flush(null);
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('al pulsar un municipio abre su diálogo y, al cerrarse, vuelve a pedir la tabla', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
    await actualizar();

    html.querySelector<HTMLElement>('tbody tr')!.click();
    expect(municipioDialogo.abrir).toHaveBeenCalledWith(albacete);
    await actualizar();
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
  });

  it('si al cerrarse la página queda vacía y no es la primera, pasa a la anterior', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 21));
    await actualizar();

    html.querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([albacete], 21));
    await actualizar();

    // Se cierra el diálogo del municipio (que lo ha borrado): la página 1 llega vacía
    html.querySelector<HTMLElement>('tbody tr')!.click();
    await actualizar();
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([], 20));
    await actualizar();
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 20));
  });

  it('al borrar el único municipio de la última página, la tabla no se queda vacía mientras llega la anterior', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 9));
    await actualizar();

    html.querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    const alcaraz = { id: 2, codigo: '02008', nombre: 'Alcaraz', provinciaId: 2 };
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([alcaraz], 9));
    await actualizar();

    // Se cierra el diálogo de Alcaraz, que lo ha borrado: la página 1 llega vacía
    html.querySelector<HTMLElement>('tbody tr')!.click();
    await actualizar();
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([], 8));
    await actualizar();
    // La petición de la página 0 sigue pendiente
    expect(html.querySelector('tbody')?.textContent).toContain('Alcaraz');

    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 8));
    await actualizar();
    expect(html.querySelector('tbody')?.textContent).toContain('Albacete');
    expect(html.querySelector('tbody')?.textContent).not.toContain('Alcaraz');
  });

  it('al borrar el único municipio de la provincia, la tabla se queda sin filas', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
    await actualizar();

    html.querySelector<HTMLElement>('tbody tr')!.click();
    await actualizar();
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await actualizar();
    expect(html.querySelectorAll('tbody tr').length).toBe(0);
  });

  it('mientras carga otra página, el total no baja a 0', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 25));
    await actualizar();

    html.querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    // La petición de la página 1 sigue pendiente
    expect(html.querySelector<HTMLInputElement>('[hgFormularioDatos] input')?.value).toBe('25');
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([albacete], 25));
  });

  it('al cambiar de página la tabla sigue en pantalla con las filas anteriores hasta que llegan las nuevas', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 25));
    await actualizar();
    const tabla = html.querySelector('hg-tabla');

    html.querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    expect(html.querySelector('hg-tabla')).toBe(tabla);
    expect(html.querySelector('tbody')?.textContent).toContain('Albacete');

    const alcaraz = { id: 2, codigo: '02008', nombre: 'Alcaraz', provinciaId: 2 };
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([alcaraz], 25));
    await actualizar();
    expect(html.querySelector('hg-tabla')).toBe(tabla);
    expect(html.querySelector('tbody')?.textContent).toContain('Alcaraz');
    expect(html.querySelector('tbody')?.textContent).not.toContain('Albacete');
  });

  it('«Añadir municipio» abre el alta en esa provincia y, al guardar, vuelve a pedir la tabla', async () => {
    http.expectOne('/api/comunidades').flush([]);
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await actualizar();

    boton('Añadir municipio').click();
    expect(municipioFormulario.abrir).toHaveBeenCalledWith(2);
    await actualizar();
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
  });
});
