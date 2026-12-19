import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { AvisoService } from '../../../../shared/ui/dialogos/aviso/aviso-service';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ProvinciaDialogoService } from '../provincia/provincia-dialogo-service';
import { ComunidadDialogo } from './comunidad-dialogo';

const URL_PROVINCIAS = '/api/comunidades/2/provincias';
const aragon = { id: 2, codigo: '02', nombre: 'Aragón' };
const teruel = { id: 44, codigo: '44', nombre: 'Teruel', comunidad: aragon };
const huesca = { id: 22, codigo: '22', nombre: 'Huesca', comunidad: aragon };
const contar = (id: number) => `/api/provincias/${id}/municipios?page=0&size=1`;
const pagina = (total: number) => ({ content: [], page: { size: 1, number: 0, totalElements: total, totalPages: total } });

describe('ComunidadDialogo', () => {
  let fixture: ComponentFixture<ComunidadDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Observable<unknown>; keydownEvents: () => Observable<unknown> };
  let confirmacion: { confirmar: ReturnType<typeof vi.fn>; confirmarDescartarCambios: ReturnType<typeof vi.fn>; confirmarDeshacerCambios: ReturnType<typeof vi.fn> };
  let provinciaDialogo: { abrir: ReturnType<typeof vi.fn> };

  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;
  // No se usa whenStable: mientras haya peticiones pendientes no termina.
  const actualizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();
  };
  const valoresDato = () => Array.from(html.querySelectorAll('[hgFormularioDatos] .c-dato__valor')).map((d) => d.textContent!.trim());
  const escribir = async (indice: number, valor: string) => {
    const input = html.querySelectorAll<HTMLInputElement>('input, textarea')[indice];
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await actualizar();
  };

  beforeEach(async () => {
    ref = { close: vi.fn(), disableClose: false, backdropClick: () => EMPTY, keydownEvents: () => EMPTY };
    confirmacion = { confirmar: vi.fn(() => of(true)), confirmarDescartarCambios: vi.fn(() => of(true)), confirmarDeshacerCambios: vi.fn(() => of(true)) };
    provinciaDialogo = { abrir: vi.fn(() => of(undefined)) };

    await TestBed.configureTestingModule({
      imports: [ComunidadDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: { comunidad: aragon } },
        { provide: MatDialogRef, useValue: ref },
        { provide: AvisoService, useValue: { mostrar: vi.fn() } },
        { provide: ConfirmacionService, useValue: confirmacion },
        { provide: ProvinciaDialogoService, useValue: provinciaDialogo },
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

    const inputs = html.querySelectorAll<HTMLInputElement>('input');
    expect(html.querySelector('h2')?.textContent).toContain('Comunidad autónoma');
    expect(inputs[0].value).toBe('02');
    expect(inputs[1].value).toBe('Aragón');
    // Los totales son texto, no cajas
    expect(html.querySelector('input[disabled]')).toBeNull();
    expect(valoresDato()).toEqual(['438', '2']);
    expect(html.querySelector('tbody')?.textContent).toContain('Teruel');
  });

  it('no enseña el total de municipios hasta que han llegado todas las respuestas', async () => {
    http.expectOne(URL_PROVINCIAS).flush([teruel, huesca]);
    await actualizar();
    http.expectOne(contar(44)).flush(pagina(236));
    await actualizar();
    const municipios = () => valoresDato()[0];
    expect(municipios()).toBe('');

    http.expectOne(contar(22)).flush(pagina(202));
    await actualizar();
    expect(municipios()).toBe('438');
  });

  it('al guardar envía el código y el nombre, y sigue usando el id', async () => {
    http.expectOne(URL_PROVINCIAS).flush([]);
    await escribir(0, '03');
    await escribir(1, 'Nueva');
    boton('Guardar').click();

    const put = http.expectOne('/api/comunidades/2');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ codigo: '03', nombre: 'Nueva' });
    put.flush({ id: 2, codigo: '03', nombre: 'Nueva' });
    await actualizar();
    expect(html.querySelector('h2')?.textContent).toContain('Comunidad autónoma');
    // Al editar, el panel avisa de que se ha actualizado
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('La comunidad autónoma ha sido actualizada.');
    // Las provincias no se vuelven a pedir: su URL lleva el id, que no cambia
    http.expectNone(URL_PROVINCIAS);

    boton('Borrar comunidad autónoma').click();
    await actualizar();
    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar comunidad autónoma',
      mensaje: '¿Borrar la comunidad autónoma "Nueva"?',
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
    // Se abre encima, con su comunidad fija
    expect(provinciaDialogo.abrir).toHaveBeenCalledWith({ provincia: teruel });
    await actualizar();
    http.expectOne(URL_PROVINCIAS).flush([teruel]);
    await actualizar();
    http.expectOne(contar(44)).flush(pagina(230));
  });

  it('«Añadir provincia» abre la provincia nueva en esa comunidad, con la comunidad fija, y al cerrarse vuelve a pedir la tabla', async () => {
    http.expectOne(URL_PROVINCIAS).flush([]);
    await actualizar();

    boton('Añadir provincia').click();
    expect(provinciaDialogo.abrir).toHaveBeenCalledWith({ comunidad: aragon });
    await actualizar();
    http.expectOne(URL_PROVINCIAS).flush([]);
  });

  it('«Deshacer cambios» restaura el código y el nombre guardados sin cerrar', async () => {
    http.expectOne(URL_PROVINCIAS).flush([]);
    await actualizar();
    expect(boton('Deshacer cambios').disabled).toBe(true);

    await escribir(1, 'Otro nombre');
    expect(boton('Deshacer cambios').disabled).toBe(false);
    boton('Deshacer cambios').click();
    await actualizar();

    expect(html.querySelectorAll<HTMLInputElement>('input')[1].value).toBe('Aragón');
    expect(ref.close).not.toHaveBeenCalled();
    // Pregunta antes de deshacer
    expect(confirmacion.confirmarDeshacerCambios).toHaveBeenCalledTimes(1);
  });
});

describe('ComunidadDialogo (nueva)', () => {
  let fixture: ComponentFixture<ComunidadDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;

  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;
  const actualizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();
  };
  const escribir = async (indice: number, valor: string) => {
    const input = html.querySelectorAll<HTMLInputElement>('input')[indice];
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await actualizar();
  };

  let refNueva: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Observable<unknown>; keydownEvents: () => Observable<unknown> };
  let confirmacionNueva: { confirmar: ReturnType<typeof vi.fn>; confirmarDescartarCambios: ReturnType<typeof vi.fn>; confirmarDeshacerCambios: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    refNueva = { close: vi.fn(), disableClose: false, backdropClick: () => EMPTY, keydownEvents: () => EMPTY };
    confirmacionNueva = { confirmar: vi.fn(() => of(true)), confirmarDescartarCambios: vi.fn(() => of(true)), confirmarDeshacerCambios: vi.fn(() => of(true)) };
    await TestBed.configureTestingModule({
      imports: [ComunidadDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: MatDialogRef, useValue: refNueva },
        { provide: ConfirmacionService, useValue: confirmacionNueva },
        { provide: ProvinciaDialogoService, useValue: { abrir: vi.fn(() => of(undefined)) } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ComunidadDialogo);
    html = fixture.nativeElement;
    await actualizar();
  });

  it('es la misma pantalla con los campos vacíos, los contadores a 0 y lo que depende del registro apagado', () => {
    expect(html.querySelector('h2')?.textContent).toContain('Comunidad autónoma');
    const inputs = html.querySelectorAll<HTMLInputElement>('input');
    expect(inputs[0].value).toBe('');
    expect(inputs[1].value).toBe('');
    expect(Array.from(html.querySelectorAll('[hgFormularioDatos] .c-dato__valor')).map((d) => d.textContent!.trim())).toEqual(['0', '0']);
    expect(boton('Borrar comunidad autónoma').disabled).toBe(true);
    expect(boton('Añadir provincia').disabled).toBe(true);
    expect(html.querySelector('table')).toBeNull();
    http.expectNone(URL_PROVINCIAS);
  });

  it('el código es opcional: sin código crea la comunidad sin mandarlo, y después el diálogo pasa a edición', async () => {
    await escribir(1, 'Nueva');
    boton('Guardar').click();

    const post = http.expectOne('/api/comunidades');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ nombre: 'Nueva' });
    post.flush({ id: 20, codigo: '20', nombre: 'Nueva' });
    await actualizar();

    expect(html.querySelector('h2')?.textContent).toContain('Comunidad autónoma');
    expect(html.querySelectorAll<HTMLInputElement>('input')[0].value).toBe('20');
    expect(boton('Borrar comunidad autónoma').disabled).toBe(false);
    expect(boton('Añadir provincia').disabled).toBe(false);
    // El panel confirma la creación con el registro guardado: código y nombre
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Se ha guardado la comunidad autónoma «20 - Nueva».');
    http.expectOne('/api/comunidades/20/provincias').flush([]);
  });

  it('en el alta hay «Cancelar», siempre encendido, que no vacía los campos, y no hay «Deshacer cambios»', async () => {
    expect(boton('Cancelar').disabled).toBe(false);
    expect(boton('Deshacer cambios')).toBeUndefined();

    await escribir(1, 'Nueva');
    confirmacionNueva.confirmarDescartarCambios.mockReturnValueOnce(of(false));
    boton('Cancelar').click();
    await actualizar();

    expect(html.querySelectorAll<HTMLInputElement>('input')[1].value).toBe('Nueva');
    expect(refNueva.close).not.toHaveBeenCalled();
    expect(boton('Deshacer cambios')).toBeUndefined();
  });
});
