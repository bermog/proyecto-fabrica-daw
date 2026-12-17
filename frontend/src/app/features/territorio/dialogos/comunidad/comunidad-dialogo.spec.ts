import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { AvisoService } from '../../../../shared/ui/dialogos/aviso/aviso-service';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ProvinciaFormularioService } from '../provincia/provincia-formulario-service';
import { ProvinciaDialogoService } from '../provincia/provincia-dialogo-service';
import { ComunidadDialogo } from './comunidad-dialogo';

const URL_PROVINCIAS = '/api/comunidades/2/provincias';
const teruel = { id: 44, codigo: '44', nombre: 'Teruel', comunidadId: 2 };
const huesca = { id: 22, codigo: '22', nombre: 'Huesca', comunidadId: 2 };
const contar = (id: number) => `/api/provincias/${id}/municipios?page=0&size=1`;
const pagina = (total: number) => ({ content: [], page: { size: 1, number: 0, totalElements: total, totalPages: total } });

describe('ComunidadDialogo', () => {
  let fixture: ComponentFixture<ComunidadDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Observable<unknown>; keydownEvents: () => Observable<unknown> };
  let confirmacion: { confirmar: ReturnType<typeof vi.fn>; descartarCambios: ReturnType<typeof vi.fn> };
  let provinciaDialogo: { abrir: ReturnType<typeof vi.fn> };
  let provinciaFormulario: { abrir: ReturnType<typeof vi.fn> };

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
    provinciaDialogo = { abrir: vi.fn(() => of(undefined)) };
    provinciaFormulario = { abrir: vi.fn(() => of(true)) };

    await TestBed.configureTestingModule({
      imports: [ComunidadDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: { id: 2, codigo: '02', nombre: 'Aragón' } },
        { provide: MatDialogRef, useValue: ref },
        { provide: AvisoService, useValue: { mostrar: vi.fn() } },
        { provide: ConfirmacionService, useValue: confirmacion },
        { provide: ProvinciaDialogoService, useValue: provinciaDialogo },
        { provide: ProvinciaFormularioService, useValue: provinciaFormulario },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ComunidadDialogo);
    html = fixture.nativeElement;
    await actualizar();
  });

  it('enseña sus campos, los totales y la tabla de provincias', async () => {
    http.expectOne(URL_PROVINCIAS).flush([teruel, huesca]);
    await actualizar();
    http.expectOne(contar(44)).flush(pagina(236));
    http.expectOne(contar(22)).flush(pagina(202));
    await actualizar();

    const inputs = html.querySelectorAll<HTMLInputElement>('input, textarea');
    expect((html.querySelector('.c-dialogo__titulo-campo') as HTMLInputElement).value).toContain('Aragón');
    expect(inputs[1].value).toBe('02');
    expect(inputs[0].value).toBe('Aragón');
    const datos = html.querySelectorAll<HTMLInputElement>('[hgFormularioDatos] input');
    expect(datos[0].value).toBe('2');
    expect(datos[1].value).toBe('438');
    expect(html.querySelector('tbody')?.textContent).toContain('Teruel');
  });

  it('no enseña el total de municipios hasta que han llegado todas las respuestas', async () => {
    http.expectOne(URL_PROVINCIAS).flush([teruel, huesca]);
    await actualizar();
    http.expectOne(contar(44)).flush(pagina(236));
    await actualizar();
    const municipios = () => html.querySelectorAll<HTMLInputElement>('[hgFormularioDatos] input')[1].value;
    expect(municipios()).toBe('');

    http.expectOne(contar(22)).flush(pagina(202));
    await actualizar();
    expect(municipios()).toBe('438');
  });

  it('al guardar envía el código y el nombre, y sigue usando el id', async () => {
    http.expectOne(URL_PROVINCIAS).flush([]);
    await escribir(1, '03');
    await escribir(0, 'Nueva');
    boton('Guardar').click();

    const put = http.expectOne('/api/comunidades/2');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ codigo: '03', nombre: 'Nueva' });
    put.flush({ id: 2, codigo: '03', nombre: 'Nueva' });
    await actualizar();
    expect((html.querySelector('.c-dialogo__titulo-campo') as HTMLInputElement).value).toContain('Nueva');
    // Las provincias no se vuelven a pedir: su URL lleva el id, que no cambia
    http.expectNone(URL_PROVINCIAS);

    boton('Borrar comunidad').click();
    await actualizar();
    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar comunidad',
      mensaje: '¿Borrar la comunidad "Nueva"?',
      textoBoton: 'Borrar',
    });
    const delete_ = http.expectOne('/api/comunidades/2');
    expect(delete_.request.method).toBe('DELETE');
    delete_.flush(null);
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('al pulsar una provincia abre su diálogo y, al cerrarse, vuelve a pedir la tabla y los totales', async () => {
    http.expectOne(URL_PROVINCIAS).flush([teruel]);
    await actualizar();
    http.expectOne(contar(44)).flush(pagina(236));
    await actualizar();

    html.querySelector<HTMLElement>('tbody tr')!.click();
    expect(provinciaDialogo.abrir).toHaveBeenCalledWith(teruel);
    await actualizar();
    http.expectOne(URL_PROVINCIAS).flush([teruel]);
    await actualizar();
    http.expectOne(contar(44)).flush(pagina(230));
  });

  it('«Añadir provincia» abre el alta en esa comunidad y, al guardar, vuelve a pedir la tabla', async () => {
    http.expectOne(URL_PROVINCIAS).flush([]);
    await actualizar();

    boton('Añadir provincia').click();
    expect(provinciaFormulario.abrir).toHaveBeenCalledWith(2);
    await actualizar();
    http.expectOne(URL_PROVINCIAS).flush([]);
  });
});
