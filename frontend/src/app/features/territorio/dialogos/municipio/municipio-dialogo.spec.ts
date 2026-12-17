import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { AvisoService } from '../../../../shared/ui/dialogos/aviso/aviso-service';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MunicipioDialogo } from './municipio-dialogo';

describe('MunicipioDialogo', () => {
  let fixture: ComponentFixture<MunicipioDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Observable<unknown>; keydownEvents: () => Observable<unknown> };
  let confirmacion: { confirmar: ReturnType<typeof vi.fn>; descartarCambios: ReturnType<typeof vi.fn> };

  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;
  // No se usa whenStable: mientras haya peticiones de provincia o comunidad pendientes no termina.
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

    await TestBed.configureTestingModule({
      imports: [MunicipioDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: { id: 1, codigo: '02001', nombre: 'Albacete', provinciaId: 2 } },
        { provide: MatDialogRef, useValue: ref },
        { provide: AvisoService, useValue: { mostrar: vi.fn() } },
        { provide: ConfirmacionService, useValue: confirmacion },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MunicipioDialogo);
    html = fixture.nativeElement;
    await actualizar();
  });

  const PROVINCIAS = [
    { id: 2, codigo: '02', nombre: 'Albacete', comunidadId: 8 },
    { id: 3, codigo: '03', nombre: 'Alicante', comunidadId: 10 },
  ];
  const provincia = () => html.querySelector('select')!;
  const comunidad = () => html.querySelector<HTMLInputElement>('[hgFormularioDatos] input')!;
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
    const inputs = html.querySelectorAll<HTMLInputElement>('input, textarea');
    expect((html.querySelector('.c-dialogo__titulo-campo') as HTMLInputElement).value).toContain('Albacete');
    expect(inputs[1].value).toBe('02001');
    expect(inputs[1].disabled).toBe(false);
    expect(inputs[0].value).toBe('Albacete');

    await recibirProvinciaYComunidad();

    expect(provincia().disabled).toBe(false);
    expect(provincia().selectedOptions[0].textContent?.trim()).toBe('Albacete');
    expect(provincia().options.length).toBe(3);
    expect(comunidad().value).toBe('Castilla-La Mancha');
    expect(boton('Guardar').disabled).toBe(true);
  });

  it('al elegir otra provincia enseña su comunidad y, al guardar, la envía', async () => {
    await recibirProvinciaYComunidad();

    await elegirProvincia('3');
    http.expectOne('/api/comunidades/10').flush({ id: 10, codigo: '10', nombre: 'Comunitat Valenciana' });
    await actualizar();
    expect(comunidad().value).toBe('Comunitat Valenciana');

    boton('Guardar').click();
    const put = http.expectOne('/api/municipios/1');
    expect(put.request.body).toEqual({ codigo: '02001', nombre: 'Albacete', provinciaId: 3 });
    put.flush({ id: 1, codigo: '02001', nombre: 'Albacete', provinciaId: 3 });
    await actualizar();
    expect(provincia().selectedOptions[0].textContent?.trim()).toBe('Alicante');
    expect(boton('Guardar').disabled).toBe(true);
  });

  it('no deja guardar sin provincia ni sin código', async () => {
    await recibirProvinciaYComunidad();

    await elegirProvincia('');
    await escribir(1, '');
    boton('Guardar').click();
    await actualizar();

    http.expectNone('/api/municipios/1');
    expect(html.textContent).toContain('La provincia es obligatoria');
    expect(html.textContent).toContain('El código es obligatorio');
    expect(comunidad().value).toBe('');
  });

  it('al guardar envía código, nombre y provincia, y admite un código sin el prefijo de la provincia', async () => {
    await escribir(1, '99999');
    await escribir(0, 'Nuevo');
    boton('Guardar').click();

    const put = http.expectOne('/api/municipios/1');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ codigo: '99999', nombre: 'Nuevo', provinciaId: 2 });
    put.flush({ id: 1, codigo: '99999', nombre: 'Nuevo', provinciaId: 2 });
    await actualizar();
    expect((html.querySelector('.c-dialogo__titulo-campo') as HTMLInputElement).value).toContain('Nuevo');

    // Borrar usa el id y el nombre nuevo en el mensaje
    boton('Borrar municipio').click();
    await actualizar();
    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar municipio',
      mensaje: '¿Borrar el municipio "Nuevo"?',
      textoBoton: 'Borrar',
    });
    const delete_ = http.expectOne('/api/municipios/1');
    expect(delete_.request.method).toBe('DELETE');
    delete_.flush(null);
    expect(ref.close).toHaveBeenCalledWith(true);
  });
});
