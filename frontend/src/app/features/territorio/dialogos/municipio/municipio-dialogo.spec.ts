import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { AvisoService } from '../../../../shared/ui/dialogos/aviso/aviso-service';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DatosMunicipioDialogo, MunicipioDialogo } from './municipio-dialogo';

describe('MunicipioDialogo', () => {
  let fixture: ComponentFixture<MunicipioDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Observable<unknown>; keydownEvents: () => Observable<unknown> };
  let datosDialogo: DatosMunicipioDialogo;
  let confirmacion: { confirmar: ReturnType<typeof vi.fn>; confirmarDescartarCambios: ReturnType<typeof vi.fn>; confirmarRestablecer: ReturnType<typeof vi.fn> };

  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;
  // No se usa whenStable: mientras haya peticiones de provincia o comunidad pendientes no termina.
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

  // Crea el diálogo con los datos que se le pasen (por defecto, Albacete abierto desde la página)
  const crear = async (datos: DatosMunicipioDialogo = { municipio: { id: 1, codigo: '02001', nombre: 'Albacete', provinciaId: 2 } }) => {
    datosDialogo = datos;
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MunicipioDialogo);
    html = fixture.nativeElement;
    await actualizar();
  };

  beforeEach(async () => {
    ref = { close: vi.fn(), disableClose: false, backdropClick: () => EMPTY, keydownEvents: () => EMPTY };
    confirmacion = { confirmar: vi.fn(() => of(true)), confirmarDescartarCambios: vi.fn(() => of(true)), confirmarRestablecer: vi.fn(() => of(true)) };

    await TestBed.configureTestingModule({
      imports: [MunicipioDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useFactory: () => datosDialogo },
        { provide: MatDialogRef, useValue: ref },
        { provide: AvisoService, useValue: { mostrar: vi.fn() } },
        { provide: ConfirmacionService, useValue: confirmacion },
      ],
    }).compileComponents();

    await crear();
  });

  const PROVINCIAS = [
    { id: 2, codigo: '02', nombre: 'Albacete', comunidadId: 8 },
    { id: 3, codigo: '03', nombre: 'Alicante', comunidadId: 10 },
  ];
  const provincia = () => html.querySelector('select')!;
  const comunidad = () => html.querySelector('[hgFormularioDatos] .c-dato__valor')!;
  const recibirProvinciaYComunidad = async () => {
    http.expectOne('/api/provincias').flush(PROVINCIAS);
    await actualizar();
    http.expectOne('/api/comunidades/8').flush({ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' });
    await actualizar();
  };
  const elegirProvincia = async (id: string) => {
    provincia().value = id;
    provincia().dispatchEvent(new Event('change'));
    await actualizar();
  };

  it('enseña el código, el nombre y, cuando llegan, la provincia elegida y su comunidad', async () => {
    const inputs = html.querySelectorAll<HTMLInputElement>('input');
    expect(html.querySelector('h2')?.textContent).toContain('Municipio');
    expect(inputs[0].value).toBe('02001');
    expect(inputs[0].disabled).toBe(false);
    expect(inputs[1].value).toBe('Albacete');

    await recibirProvinciaYComunidad();

    expect(provincia().disabled).toBe(false);
    expect(provincia().selectedOptions[0].textContent?.trim()).toBe('Albacete');
    expect(provincia().options.length).toBe(3);
    expect(comunidad().textContent?.trim()).toBe('Castilla-La Mancha');
    expect(boton('Guardar').disabled).toBe(true);
  });

  it('al elegir otra provincia enseña su comunidad y, al guardar, la envía', async () => {
    await recibirProvinciaYComunidad();

    await elegirProvincia('3');
    http.expectOne('/api/comunidades/10').flush({ id: 10, codigo: '10', nombre: 'Comunitat Valenciana' });
    await actualizar();
    expect(comunidad().textContent?.trim()).toBe('Comunitat Valenciana');

    boton('Guardar').click();
    const put = http.expectOne('/api/municipios/1');
    expect(put.request.body).toEqual({ codigo: '02001', nombre: 'Albacete', provinciaId: 3 });
    put.flush({ id: 1, codigo: '02001', nombre: 'Albacete', provinciaId: 3 });
    await actualizar();
    expect(provincia().selectedOptions[0].textContent?.trim()).toBe('Alicante');
    expect(boton('Guardar').disabled).toBe(true);
    // El panel avisa de la actualización
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('El municipio ha sido actualizado.');
  });

  it('no deja guardar sin provincia ni sin código', async () => {
    await recibirProvinciaYComunidad();

    await elegirProvincia('');
    await escribir(0, '');
    boton('Guardar').click();
    await actualizar();

    http.expectNone('/api/municipios/1');
    expect(html.textContent).toContain('La provincia es obligatoria');
    expect(html.textContent).toContain('El código es obligatorio');
    expect(comunidad().textContent?.trim()).toBe('');
  });

  it('al guardar envía código, nombre y provincia, y admite un código sin el prefijo de la provincia', async () => {
    await escribir(0, '99999');
    await escribir(1, 'Nuevo');
    boton('Guardar').click();

    const put = http.expectOne('/api/municipios/1');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ codigo: '99999', nombre: 'Nuevo', provinciaId: 2 });
    expect(ref.close).not.toHaveBeenCalled();
    put.flush({ id: 1, codigo: '99999', nombre: 'Nuevo', provinciaId: 2 });
    await actualizar();

    // Al guardar se queda abierto y el panel avisa de la actualización
    expect(ref.close).not.toHaveBeenCalled();
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('El municipio ha sido actualizado.');
  });

  it('«Borrar» pide confirmación, borra con el id y cierra el diálogo con true', async () => {
    boton('Borrar municipio').click();
    await actualizar();
    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar municipio',
      mensaje: '¿Borrar el municipio "Albacete"?',
      textoBoton: 'Borrar',
    });
    const delete_ = http.expectOne('/api/municipios/1');
    expect(delete_.request.method).toBe('DELETE');
    delete_.flush(null);
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('un municipio nuevo es la misma pantalla vacía, con «Borrar» apagado, y se crea con POST sin código y se queda abierto', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [MunicipioDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useFactory: () => datosDialogo },
        { provide: MatDialogRef, useValue: ref },
        { provide: ConfirmacionService, useValue: confirmacion },
      ],
    }).compileComponents();
    await crear({ provinciaId: 2 });
    http.expectOne('/api/provincias').flush(PROVINCIAS);
    await actualizar();
    http.expectOne('/api/comunidades/8').flush({ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' });
    await actualizar();

    expect(html.querySelector('h2')?.textContent).toContain('Municipio');
    expect(html.querySelectorAll<HTMLInputElement>('input')[1].value).toBe('');
    expect(boton('Borrar municipio').disabled).toBe(true);
    expect(provincia().selectedOptions[0].textContent?.trim()).toBe('Albacete');

    await escribir(1, 'Nuevo');
    boton('Guardar').click();
    const post = http.expectOne('/api/municipios');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ nombre: 'Nuevo', provinciaId: 2 });
    post.flush({ id: 9000, codigo: '02999', nombre: 'Nuevo', provinciaId: 2 });
    await actualizar();

    // Al crearlo se queda abierto, con «Borrar» encendido y el panel confirmando con el registro guardado
    expect(boton('Borrar municipio').disabled).toBe(false);
    expect(ref.close).not.toHaveBeenCalled();
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Se ha guardado el municipio «02999 - Nuevo».');
  });
});
