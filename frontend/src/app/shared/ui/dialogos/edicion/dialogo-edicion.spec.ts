import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { ConfirmacionService } from '../confirmacion/confirmacion-service';
import { confirmacionFalsa } from '../confirmacion/confirmacion-falsa.testing';
import { MatDialogRef } from '@angular/material/dialog';
import { DialogoEdicion } from './dialogo-edicion';

interface Elemento {
  id: number;
  codigo: string;
  nombre: string;
}

describe('DialogoEdicion', () => {
  let fixture: ComponentFixture<DialogoEdicion<Elemento>>;
  let html: HTMLElement;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Subject<void>; keydownEvents: () => Subject<{ key: string }> };
  let clicFuera: Subject<void>;
  let teclas: Subject<{ key: string }>;
  let confirmacion: ReturnType<typeof confirmacionFalsa>;
  let crear: ReturnType<typeof vi.fn>;
  let editar: ReturnType<typeof vi.fn>;
  let borrar: ReturnType<typeof vi.fn>;

  const boton = (texto: string) =>
    Array.from(html.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === texto)!;
  const escribir = async (valor: string) => {
    const input = html.querySelector('input')!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    clicFuera = new Subject<void>();
    teclas = new Subject<{ key: string }>();
    ref = { close: vi.fn(), disableClose: false, backdropClick: () => clicFuera, keydownEvents: () => teclas };
    confirmacion = confirmacionFalsa();
    crear = vi.fn(() => of({ data: { id: 5, codigo: '05', nombre: 'Nueva' }, messages: { info: 'Comunidad autónoma creada' } }));
    editar = vi.fn(() =>
      of({ data: { id: 2, codigo: '02', nombre: 'Aragón guardado' }, messages: { info: 'Comunidad autónoma actualizada' } }),
    );
    borrar = vi.fn(() => of(null));

    await TestBed.configureTestingModule({
      imports: [DialogoEdicion],
      providers: [
        { provide: MatDialogRef, useValue: ref },
        { provide: ConfirmacionService, useValue: confirmacion },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent<DialogoEdicion<Elemento>>(DialogoEdicion);
    fixture.componentRef.setInput('entidad', { nombre: 'comunidad autónoma', femenina: true });
    fixture.componentRef.setInput('id', 2);
    fixture.componentRef.setInput('campos', [
      {
        nombre: 'nombre',
        etiqueta: 'Nombre',
        valor: 'Aragón',
        validaciones: [Validators.required],
        errores: { required: 'Escribe el nombre' },
      },
    ]);
    fixture.componentRef.setInput('datos', [{ etiqueta: 'Provincias', valor: () => 3 }]);
    fixture.componentRef.setInput('crear', crear);
    fixture.componentRef.setInput('editar', editar);
    fixture.componentRef.setInput('borrar', borrar);
    html = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('enseña el título, los campos, los datos y los botones', () => {
    expect(html.querySelector('h2')?.textContent).toContain('Comunidad autónoma');
    expect(html.querySelector('header textarea, header input, header hg-icono[nombre=edit]')).toBeNull();
    expect(html.querySelector('hg-dato')?.textContent).toContain('Provincias');
    expect(html.querySelector('input[disabled]')).toBeNull();
    expect(html.querySelector('input')?.value).toBe('Aragón');
    expect(html.querySelector('[hgFormularioDatos]')?.textContent).toContain('Provincias');
    expect(boton('Guardar').disabled).toBe(true);
    expect(boton('Borrar comunidad autónoma')).toBeTruthy();
  });

  it('guardar un registro que existe lo edita: sigue abierto, Guardar se apaga y el panel avisa de que se ha actualizado', async () => {
    await escribir('Aragón nuevo');
    expect(boton('Guardar').disabled).toBe(false);

    boton('Guardar').click();
    await fixture.whenStable();

    expect(editar).toHaveBeenCalledWith(2, { nombre: 'Aragón nuevo' });
    expect(crear).not.toHaveBeenCalled();
    expect(html.querySelector('input')?.value).toBe('Aragón guardado');
    expect(boton('Guardar').disabled).toBe(true);
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Comunidad autónoma actualizada: «02 - Aragón guardado».');
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('guardar un registro nuevo lo crea, pasa su id a quien lo usa y el panel lo confirma con el código y el nombre', async () => {
    fixture.componentRef.setInput('id', undefined);
    await fixture.whenStable();
    await escribir('Nueva');

    boton('Guardar').click();
    await fixture.whenStable();

    expect(crear).toHaveBeenCalledWith({ nombre: 'Nueva' });
    expect(editar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.id()).toBe(5);
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Comunidad autónoma creada: «05 - Nueva».');
    expect(boton('Borrar comunidad autónoma').disabled).toBe(false);
  });

  it('el aviso del panel es el que trae la respuesta, con el código y el nombre guardados', async () => {
    fixture.componentRef.setInput('entidad', { nombre: 'municipio', femenina: false });
    editar.mockReturnValue(of({ data: { id: 2, codigo: '02', nombre: 'Otro' }, messages: { info: 'Municipio actualizado' } }));
    await escribir('Otro');

    boton('Guardar').click();
    await fixture.whenStable();

    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Municipio actualizado: «02 - Otro».');
  });

  it('guardar mal: sale el motivo en el panel de mensajes y no se pierde lo escrito', async () => {
    editar.mockReturnValue(throwError(() => new HttpErrorResponse({ error: { data: null, messages: { error: [{ code: 'CODIGO_ALREADY_EXISTS', description: 'Ya existe' }] } }, status: 409 })));
    await escribir('Aragón nuevo');

    boton('Guardar').click();
    await fixture.whenStable();

    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Ya existe');
    expect(html.querySelector('input')?.value).toBe('Aragón nuevo');
    expect(boton('Guardar').disabled).toBe(false);
    expect(html.querySelector('.c-mensajes')?.textContent).not.toContain('actualizada');
  });

  it('borrar bien: confirma con el nombre guardado, borra por id y cierra el diálogo', async () => {
    boton('Borrar comunidad autónoma').click();
    await fixture.whenStable();

    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar comunidad autónoma',
      mensaje: '¿Borrar la comunidad autónoma "Aragón"?',
      textoBoton: 'Borrar',
    });
    expect(borrar).toHaveBeenCalledWith(2);
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('la confirmación del borrado usa el nombre guardado más reciente', async () => {
    await escribir('Aragón nuevo');
    boton('Guardar').click();
    await fixture.whenStable();

    boton('Borrar comunidad autónoma').click();
    await fixture.whenStable();

    expect(confirmacion.confirmar).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: '¿Borrar la comunidad autónoma "Aragón guardado"?' }),
    );
  });

  it('borrar mal: sale el motivo en el panel y el diálogo sigue abierto', async () => {
    borrar.mockReturnValue(throwError(() => new HttpErrorResponse({ error: { data: null, messages: { error: [{ code: 'TIENE_PROVINCIAS', description: 'Tiene provincias' }] } }, status: 409 })));

    boton('Borrar comunidad autónoma').click();
    await fixture.whenStable();

    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Tiene provincias');
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('con un motivo para no borrar, lo enseña en el panel sin pedir confirmación ni llamar a la API', async () => {
    fixture.componentRef.setInput('motivoNoBorrable', 'La comunidad autónoma tiene provincias');

    boton('Borrar comunidad autónoma').click();
    await fixture.whenStable();

    expect(html.querySelector('.c-mensajes')?.textContent).toContain('La comunidad autónoma tiene provincias');
    expect(confirmacion.confirmar).not.toHaveBeenCalled();
    expect(borrar).not.toHaveBeenCalled();
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('un registro nuevo tiene «Borrar» apagado hasta que existe', async () => {
    fixture.componentRef.setInput('id', undefined);
    await fixture.whenStable();
    expect(boton('Borrar comunidad autónoma').disabled).toBe(true);

    fixture.componentRef.setInput('id', 2);
    await fixture.whenStable();
    expect(boton('Borrar comunidad autónoma').disabled).toBe(false);
  });

  it('«Deshacer cambios» está apagado sin cambios y, con cambios, restaura lo guardado sin cerrar', async () => {
    expect(boton('Deshacer cambios').disabled).toBe(true);

    await escribir('Aragón nuevo');
    expect(boton('Deshacer cambios').disabled).toBe(false);

    boton('Deshacer cambios').click();
    await fixture.whenStable();

    expect(html.querySelector('input')?.value).toBe('Aragón');
    expect(boton('Deshacer cambios').disabled).toBe(true);
    expect(ref.close).not.toHaveBeenCalled();
    expect(confirmacion.confirmarDeshacerCambios).toHaveBeenCalledTimes(1);
  });

  it('sin id el botón se llama «Cancelar», está encendido sin cambios y no hay «Deshacer cambios»', async () => {
    fixture.componentRef.setInput('id', undefined);
    await fixture.whenStable();

    expect(boton('Cancelar').disabled).toBe(false);
    expect(boton('Deshacer cambios')).toBeUndefined();
  });

  it('tras guardar en el alta el botón pasa a «Deshacer cambios»: apagado sin cambios y, con cambios, deshace sin cerrar', async () => {
    fixture.componentRef.setInput('id', undefined);
    await fixture.whenStable();
    await escribir('Nueva');
    boton('Guardar').click();
    await fixture.whenStable();

    expect(boton('Cancelar')).toBeUndefined();
    expect(boton('Deshacer cambios').disabled).toBe(true);

    await escribir('Otra');
    boton('Deshacer cambios').click();
    await fixture.whenStable();

    expect(confirmacion.confirmarDeshacerCambios).toHaveBeenCalledTimes(1);
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('borrar cancelando la confirmación no llama a la API', async () => {
    confirmacion.confirmar.mockReturnValue(of(false));

    boton('Borrar comunidad autónoma').click();
    await fixture.whenStable();

    expect(borrar).not.toHaveBeenCalled();
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('el diálogo desactiva el cierre automático de Material', () => {
    expect(ref.disableClose).toBe(true);
  });

  describe('cerrar desde «Cancelar», la ×, el clic fuera o Escape', () => {
    // «Cancelar» solo existe con el diálogo en alta: antes hay que quitarle el id.
    const alta = async () => {
      fixture.componentRef.setInput('id', undefined);
      await fixture.whenStable();
    };
    const formas: Record<string, { preparar?: () => Promise<void>; cerrar: () => void }> = {
      '«Cancelar»': { preparar: alta, cerrar: () => boton('Cancelar').click() },
      'la ×': { cerrar: () => html.querySelector<HTMLElement>('header button')!.click() },
      'el clic fuera': { cerrar: () => clicFuera.next() },
      Escape: { cerrar: () => teclas.next({ key: 'Escape' }) },
    };

    for (const [nombre, { preparar, cerrar }] of Object.entries(formas)) {
      it(`${nombre} cierra sin preguntar si no hay cambios`, async () => {
        await preparar?.();
        cerrar();

        expect(confirmacion.confirmarDescartarCambios).not.toHaveBeenCalled();
        expect(ref.close).toHaveBeenCalledTimes(1);
      });

      it(`${nombre} pregunta si hay cambios y cierra si se descartan`, async () => {
        await preparar?.();
        await escribir('Aragón nuevo');

        cerrar();

        expect(confirmacion.confirmarDescartarCambios).toHaveBeenCalledTimes(1);
        expect(ref.close).toHaveBeenCalledTimes(1);
      });

      it(`${nombre} pregunta si hay cambios y, si se cancela, el diálogo sigue abierto`, async () => {
        confirmacion.confirmarDescartarCambios.mockReturnValue(of(false));
        await preparar?.();
        await escribir('Aragón nuevo');

        cerrar();

        expect(confirmacion.confirmarDescartarCambios).toHaveBeenCalledTimes(1);
        expect(ref.close).not.toHaveBeenCalled();
      });
    }

    it('otra tecla no cierra', () => {
      teclas.next({ key: 'a' });

      expect(ref.close).not.toHaveBeenCalled();
    });

    it('«Cancelar», Escape o clic dos veces seguidas preguntan una sola vez', async () => {
      const respuesta = new Subject<boolean>();
      confirmacion.confirmarDescartarCambios.mockReturnValue(respuesta);
      await alta();
      await escribir('Aragón nuevo');

      teclas.next({ key: 'Escape' });
      teclas.next({ key: 'Escape' });
      clicFuera.next();
      boton('Cancelar').click();
      boton('Cancelar').click();

      expect(confirmacion.confirmarDescartarCambios).toHaveBeenCalledTimes(1);

      respuesta.next(false);
      teclas.next({ key: 'Escape' });
      expect(confirmacion.confirmarDescartarCambios).toHaveBeenCalledTimes(2);
    });
  });
});
