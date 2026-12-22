import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { AvisoService } from '../../../../shared/ui/dialogos/aviso/aviso-service';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { confirmacionFalsa } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-falsa.testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MunicipioDialogoService } from '../municipio/municipio-dialogo-service';
import { DatosProvinciaDialogo, ProvinciaDialogo } from './provincia-dialogo';

const URL_MUNICIPIOS = '/api/provincias/2/municipios?page=0&size=8';
const pagina = (data: object[], total: number) => ({
  data,
  pagination: { size: 8, number: 0, totalElements: total, totalPages: 2 },
});
const castillaLaMancha = { id: 8, codigo: '08', nombre: 'Castilla-La Mancha' };
const provinciaAlbacete = { id: 2, codigo: '02', nombre: 'Albacete', comunidad: castillaLaMancha };
const albacete = { id: 1, codigo: '02001', nombre: 'Albacete', provincia: provinciaAlbacete };

describe('ProvinciaDialogo', () => {
  let fixture: ComponentFixture<ProvinciaDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;
  let datosDialogo: DatosProvinciaDialogo;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Observable<unknown>; keydownEvents: () => Observable<unknown> };
  let confirmacion: ReturnType<typeof confirmacionFalsa>;
  let municipioDialogo: { abrir: ReturnType<typeof vi.fn> };

  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;
  // No se usa whenStable: mientras haya peticiones pendientes no termina.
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

  const valoresDato = () => Array.from(html.querySelectorAll('[hgFormularioDatos] .c-dato__valor')).map((d) => d.textContent!.trim());

  const crear = async (datos: DatosProvinciaDialogo = { provincia: provinciaAlbacete }) => {
    datosDialogo = datos;
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProvinciaDialogo);
    html = fixture.nativeElement;
    await actualizar();
  };

  beforeEach(async () => {
    ref = { close: vi.fn(), disableClose: false, backdropClick: () => EMPTY, keydownEvents: () => EMPTY };
    confirmacion = confirmacionFalsa();
    municipioDialogo = { abrir: vi.fn(() => of(undefined)) };

    await TestBed.configureTestingModule({
      imports: [ProvinciaDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useFactory: () => datosDialogo },
        { provide: MatDialogRef, useValue: ref },
        { provide: AvisoService, useValue: { mostrar: vi.fn() } },
        { provide: ConfirmacionService, useValue: confirmacion },
        { provide: MunicipioDialogoService, useValue: municipioDialogo },
      ],
    }).compileComponents();

    await crear();
  });

  it('enseña sus campos, la lista de comunidades, el número de municipios y la tabla', async () => {
    http.expectOne('/api/comunidades').flush({
      data: [
        { id: 8, codigo: '08', nombre: 'Castilla-La Mancha' },
        { id: 1, codigo: '01', nombre: 'Andalucía' },
      ],
    });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 25));
    await actualizar();

    const inputs = html.querySelectorAll<HTMLInputElement>('input');
    expect(html.querySelector('h2')?.textContent).toContain('Provincia');
    expect(inputs[0].value).toBe('02');
    expect(inputs[1].value).toBe('Albacete');
    expect(html.querySelectorAll('select option').length).toBe(3);
    expect(html.querySelector('select')?.selectedOptions[0].textContent?.trim()).toBe('Castilla-La Mancha');
    expect(valoresDato()).toEqual(['25']);
    expect(html.querySelector('input[disabled]')).toBeNull();
    expect(html.querySelector('tbody')?.textContent).toContain('Albacete');
  });

  it('con un solo municipio, el título de la lista va en singular', async () => {
    http.expectOne('/api/comunidades').flush({ data: [] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
    await actualizar();

    expect(html.querySelector('h3')?.textContent?.trim()).toBe('Municipio');
  });

  it('al guardar envía el código, el nombre y la comunidad, y sigue usando el id', async () => {
    http.expectOne('/api/comunidades').flush({ data: [{ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' }] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await escribir(0, '03');
    await escribir(1, 'Nueva');
    boton('Guardar').click();

    const put = http.expectOne('/api/provincias/2');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ codigo: '03', nombre: 'Nueva', comunidadId: 8 });
    put.flush({ data: { id: 2, codigo: '03', nombre: 'Nueva', comunidad: castillaLaMancha }, messages: { info: 'Provincia actualizada' } });
    await actualizar();
    expect(html.querySelector('h2')?.textContent).toContain('Provincia');
    // La lista sigue marcando la comunidad, aunque la que devuelve la API es otra copia
    expect(html.querySelector('select')?.selectedOptions[0].textContent?.trim()).toBe('Castilla-La Mancha');
    expect(boton('Guardar').disabled).toBe(true);
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Provincia actualizada: «03 - Nueva».');

    boton('Borrar provincia').click();
    await actualizar();
    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar provincia',
      mensaje: '¿Borrar la provincia "Nueva"?',
      textoBoton: 'Borrar',
    });
    const delete_ = http.expectOne('/api/provincias/2');
    expect(delete_.request.method).toBe('DELETE');
    delete_.flush({ data: null, messages: { info: 'Provincia borrada' } });
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('borrar con municipios enseña el motivo sin pedir confirmación ni llamar a la API', async () => {
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 25));
    await actualizar();

    boton('Borrar provincia').click();
    await actualizar();

    expect(html.querySelector('.c-mensajes')?.textContent).toContain('La provincia tiene municipios');
    expect(confirmacion.confirmar).not.toHaveBeenCalled();
    http.expectNone('/api/provincias/2');
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('borrar sin municipios pide confirmación y borra', async () => {
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await actualizar();

    boton('Borrar provincia').click();

    expect(confirmacion.confirmar).toHaveBeenCalledTimes(1);
    expect(http.expectOne('/api/provincias/2').request.method).toBe('DELETE');
  });

  it('si no se han podido cargar los municipios, el borrado sigue y el motivo lo da el backend', async () => {
    http.expectOne(URL_MUNICIPIOS).flush(null, { status: 500, statusText: 'Error' });
    await actualizar();

    boton('Borrar provincia').click();
    http.expectOne('/api/provincias/2').flush(
      { data: null, messages: { error: [{ code: 'TERRITORIO_HAS_CHILDREN', description: 'La provincia tiene municipios' }] } },
      { status: 409, statusText: 'Conflict' },
    );
    await actualizar();

    expect(html.querySelector('.c-mensajes')?.textContent).toContain('La provincia tiene municipios');
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('al pulsar un municipio abre su diálogo y, al cerrarse, vuelve a pedir la tabla', async () => {
    http.expectOne('/api/comunidades').flush({ data: [] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
    await actualizar();

    html.querySelector<HTMLElement>('tbody tr')!.click();
    expect(municipioDialogo.abrir).toHaveBeenCalledWith({ municipio: albacete });
    await actualizar();
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
  });

  it('si al cerrarse la página queda vacía y no es la primera, pasa a la anterior', async () => {
    http.expectOne('/api/comunidades').flush({ data: [] });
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
    http.expectOne('/api/comunidades').flush({ data: [] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 9));
    await actualizar();

    html.querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    const alcaraz = { id: 2, codigo: '02008', nombre: 'Alcaraz', provincia: provinciaAlbacete };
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
    http.expectOne('/api/comunidades').flush({ data: [] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
    await actualizar();

    html.querySelector<HTMLElement>('tbody tr')!.click();
    await actualizar();
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await actualizar();
    expect(html.querySelectorAll('tbody tr').length).toBe(0);
  });

  it('mientras carga otra página, el total no baja a 0', async () => {
    http.expectOne('/api/comunidades').flush({ data: [] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 25));
    await actualizar();

    html.querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    // La petición de la página 1 sigue pendiente
    expect(valoresDato()).toEqual(['25']);
    expect(html.querySelector('input[disabled]')).toBeNull();
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([albacete], 25));
  });

  it('al cambiar de página la tabla sigue en pantalla con las filas anteriores hasta que llegan las nuevas', async () => {
    http.expectOne('/api/comunidades').flush({ data: [] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 25));
    await actualizar();
    const tabla = html.querySelector('hg-tabla');

    html.querySelector<HTMLElement>('[aria-label="Página siguiente"]')!.click();
    await actualizar();
    expect(html.querySelector('hg-tabla')).toBe(tabla);
    expect(html.querySelector('tbody')?.textContent).toContain('Albacete');

    const alcaraz = { id: 2, codigo: '02008', nombre: 'Alcaraz', provincia: provinciaAlbacete };
    http.expectOne('/api/provincias/2/municipios?page=1&size=8').flush(pagina([alcaraz], 25));
    await actualizar();
    expect(html.querySelector('hg-tabla')).toBe(tabla);
    expect(html.querySelector('tbody')?.textContent).toContain('Alcaraz');
    expect(html.querySelector('tbody')?.textContent).not.toContain('Albacete');
  });

  it('«Añadir municipio» abre el municipio nuevo en esa provincia, con la provincia fija, y al cerrarse vuelve a pedir la tabla', async () => {
    http.expectOne('/api/comunidades').flush({ data: [] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await actualizar();

    boton('Añadir municipio').click();
    expect(municipioDialogo.abrir).toHaveBeenCalledWith({ provincia: provinciaAlbacete });
    await actualizar();
    http.expectOne(URL_MUNICIPIOS).flush(pagina([albacete], 1));
  });

  describe('la comunidad', () => {
    it('abierta desde la página, es una lista que se puede cambiar', async () => {
      http.expectOne('/api/comunidades').flush({ data: [{ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' }] });
      http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
      await actualizar();

      expect(html.querySelector('select')).not.toBeNull();
    });
  });
});

describe('ProvinciaDialogo (desde su comunidad)', () => {
  let fixture: ComponentFixture<ProvinciaDialogo>;
  let html: HTMLElement;
  let http: HttpTestingController;
  const actualizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();
  };
  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;

  async function crear(datos: DatosProvinciaDialogo) {
    await TestBed.configureTestingModule({
      imports: [ProvinciaDialogo],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: datos },
        { provide: MatDialogRef, useValue: { close: vi.fn(), disableClose: false, backdropClick: () => EMPTY, keydownEvents: () => EMPTY } },
        { provide: ConfirmacionService, useValue: confirmacionFalsa() },
        { provide: MunicipioDialogoService, useValue: { abrir: vi.fn(() => of(undefined)) } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProvinciaDialogo);
    html = fixture.nativeElement;
    await actualizar();
  }

  it('abierta desde su comunidad es igual que desde su página: la lista con esa comunidad elegida, que se puede cambiar', async () => {
    await crear({ provincia: provinciaAlbacete });
    http.expectOne('/api/comunidades').flush({ data: [{ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' }, { id: 1, codigo: '01', nombre: 'Andalucía' }] });
    http.expectOne(URL_MUNICIPIOS).flush(pagina([], 0));
    await actualizar();

    const comunidad = html.querySelector('select')!;
    expect(comunidad.selectedOptions[0].textContent?.trim()).toBe('Castilla-La Mancha');
    comunidad.selectedIndex = Array.from(comunidad.options).findIndex((opcion) => opcion.textContent?.trim() === 'Andalucía');
    comunidad.dispatchEvent(new Event('change'));
    await actualizar();
    boton('Guardar').click();
    const put = http.expectOne('/api/provincias/2');
    expect(put.request.body).toEqual({ codigo: '02', nombre: 'Albacete', comunidadId: 1 });
  });

  describe('provincia nueva', () => {
    it('es la misma pantalla vacía, con «Borrar», «Añadir municipio» y la lista apagados y 0 municipios', async () => {
      await crear({ comunidad: castillaLaMancha });
      http.expectOne('/api/comunidades').flush({ data: [{ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' }] });
      await actualizar();

      expect(html.querySelector('h2')?.textContent).toContain('Provincia');
      expect(html.querySelectorAll<HTMLInputElement>('input')[1].value).toBe('');
      expect(Array.from(html.querySelectorAll('[hgFormularioDatos] .c-dato__valor')).map((d) => d.textContent!.trim())).toEqual(['0']);
      expect(boton('Borrar provincia').disabled).toBe(true);
      expect(boton('Añadir municipio').disabled).toBe(true);
      expect(html.querySelector('table')).toBeNull();
      http.expectNone(URL_MUNICIPIOS);
    });

    it('guarda con POST, con la comunidad de donde se abrió y sin código, y pasa a edición', async () => {
      await crear({ comunidad: castillaLaMancha });
      http.expectOne('/api/comunidades').flush({ data: [{ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' }] });
      await actualizar();
      const nombre = html.querySelectorAll<HTMLInputElement>('input')[1];
      nombre.value = 'Nueva';
      nombre.dispatchEvent(new Event('input'));
      await actualizar();
      boton('Guardar').click();

      const post = http.expectOne('/api/provincias');
      expect(post.request.method).toBe('POST');
      expect(post.request.body).toEqual({ nombre: 'Nueva', comunidadId: 8 });
      post.flush({ data: { id: 60, codigo: '60', nombre: 'Nueva', comunidad: castillaLaMancha }, messages: { info: 'Provincia creada' } });
      await actualizar();

      expect(boton('Borrar provincia').disabled).toBe(false);
      expect(boton('Añadir municipio').disabled).toBe(false);
      expect(html.querySelector('.c-mensajes')?.textContent).toContain('Provincia creada: «60 - Nueva».');
      http.expectOne('/api/provincias/60/municipios?page=0&size=8').flush(pagina([], 0));
    });

    it('desde la página, la comunidad es una lista vacía y obligatoria', async () => {
      await crear({});
      http.expectOne('/api/comunidades').flush({ data: [{ id: 8, codigo: '08', nombre: 'Castilla-La Mancha' }] });
      await actualizar();

      const select = html.querySelector('select')!;
      expect(select.selectedOptions[0].textContent?.trim()).toBe('Elige una opción');
      const nombre = html.querySelectorAll<HTMLInputElement>('input')[1];
      nombre.value = 'Nueva';
      nombre.dispatchEvent(new Event('input'));
      await actualizar();
      boton('Guardar').click();
      await actualizar();

      http.expectNone('/api/provincias');
      expect(html.querySelector('.c-mensajes')?.textContent).toContain('La comunidad autónoma es obligatoria');
    });
  });
});
