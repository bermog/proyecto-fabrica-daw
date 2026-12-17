import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { AvisoService } from '../aviso/aviso-service';
import { ConfirmacionService } from '../confirmacion/confirmacion-service';
import { MatDialogRef } from '@angular/material/dialog';
import { DialogoEdicion } from './dialogo-edicion';

interface Elemento {
  codigo: string;
  nombre: string;
}

describe('DialogoEdicion', () => {
  let fixture: ComponentFixture<DialogoEdicion<Elemento>>;
  let html: HTMLElement;
  let ref: { close: ReturnType<typeof vi.fn>; disableClose: boolean; backdropClick: () => Subject<void>; keydownEvents: () => Subject<{ key: string }> };
  let clicFuera: Subject<void>;
  let teclas: Subject<{ key: string }>;
  let aviso: { mostrar: ReturnType<typeof vi.fn> };
  let confirmacion: { confirmar: ReturnType<typeof vi.fn>; descartarCambios: ReturnType<typeof vi.fn> };
  let guardar: ReturnType<typeof vi.fn>;
  let borrar: ReturnType<typeof vi.fn>;
  let guardados: Elemento[];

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
    aviso = { mostrar: vi.fn() };
    confirmacion = { confirmar: vi.fn(() => of(true)), descartarCambios: vi.fn(() => of(true)) };
    guardar = vi.fn(() => of({ codigo: '02', nombre: 'Aragón guardado' }));
    borrar = vi.fn(() => of(null));
    guardados = [];

    await TestBed.configureTestingModule({
      imports: [DialogoEdicion],
      providers: [
        { provide: MatDialogRef, useValue: ref },
        { provide: AvisoService, useValue: aviso },
        { provide: ConfirmacionService, useValue: confirmacion },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent<DialogoEdicion<Elemento>>(DialogoEdicion);
    fixture.componentRef.setInput('titulo', 'Aragón');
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
    fixture.componentRef.setInput('guardar', guardar);
    fixture.componentRef.setInput('borrar', borrar);
    fixture.componentRef.setInput('confirmacionBorrado', () => ({
      titulo: 'Borrar comunidad',
      mensaje: '¿Borrar la comunidad "Aragón"?',
      textoBoton: 'Borrar',
    }));
    fixture.componentInstance.guardado.subscribe((g) => guardados.push(g));
    html = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('enseña el título, los campos, los datos y los botones', () => {
    expect(html.querySelector('h2')?.textContent).toContain('Aragón');
    expect(html.querySelector('input')?.value).toBe('Aragón');
    expect(html.querySelector('[hgFormularioDatos]')?.textContent).toContain('Provincias');
    expect(boton('Guardar').disabled).toBe(true);
    expect(boton('Borrar')).toBeTruthy();
  });

  it('guardar bien: sigue abierto, Guardar se apaga y emite lo guardado', async () => {
    await escribir('Aragón nuevo');
    expect(boton('Guardar').disabled).toBe(false);

    boton('Guardar').click();
    await fixture.whenStable();

    expect(guardar).toHaveBeenCalledWith({ nombre: 'Aragón nuevo' });
    expect(guardados).toEqual([{ codigo: '02', nombre: 'Aragón guardado' }]);
    expect(html.querySelector('input')?.value).toBe('Aragón guardado');
    expect(boton('Guardar').disabled).toBe(true);
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('guardar mal: sale el aviso con el motivo y no se pierde lo escrito', async () => {
    guardar.mockReturnValue(throwError(() => new HttpErrorResponse({ error: { detail: 'Ya existe' }, status: 409 })));
    await escribir('Aragón nuevo');

    boton('Guardar').click();
    await fixture.whenStable();

    expect(aviso.mostrar).toHaveBeenCalledWith({ titulo: 'Error', mensaje: 'Ya existe' });
    expect(html.querySelector('input')?.value).toBe('Aragón nuevo');
    expect(boton('Guardar').disabled).toBe(false);
    expect(guardados).toEqual([]);
  });

  it('borrar bien: confirma, borra y cierra el diálogo', async () => {
    boton('Borrar').click();
    await fixture.whenStable();

    expect(confirmacion.confirmar).toHaveBeenCalledWith({
      titulo: 'Borrar comunidad',
      mensaje: '¿Borrar la comunidad "Aragón"?',
      textoBoton: 'Borrar',
    });
    expect(borrar).toHaveBeenCalled();
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('borrar mal: sale el aviso y el diálogo sigue abierto', async () => {
    borrar.mockReturnValue(throwError(() => new HttpErrorResponse({ error: { detail: 'Tiene provincias' }, status: 409 })));

    boton('Borrar').click();
    await fixture.whenStable();

    expect(aviso.mostrar).toHaveBeenCalledWith({ titulo: 'Error', mensaje: 'Tiene provincias' });
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('borrar cancelando la confirmación no llama a la API', async () => {
    confirmacion.confirmar.mockReturnValue(of(false));

    boton('Borrar').click();
    await fixture.whenStable();

    expect(borrar).not.toHaveBeenCalled();
    expect(ref.close).not.toHaveBeenCalled();
  });

  it('el diálogo desactiva el cierre automático de Material', () => {
    expect(ref.disableClose).toBe(true);
  });

  describe('cerrar desde la ×, el clic fuera o Escape', () => {
    const formas: Record<string, () => void> = {
      'la ×': () => html.querySelector<HTMLElement>('header button')!.click(),
      'el clic fuera': () => clicFuera.next(),
      Escape: () => teclas.next({ key: 'Escape' }),
    };

    for (const [nombre, cerrar] of Object.entries(formas)) {
      it(`${nombre} cierra sin preguntar si no hay cambios`, () => {
        cerrar();

        expect(confirmacion.descartarCambios).not.toHaveBeenCalled();
        expect(ref.close).toHaveBeenCalledTimes(1);
      });

      it(`${nombre} pregunta si hay cambios y cierra si se descartan`, async () => {
        await escribir('Aragón nuevo');

        cerrar();

        expect(confirmacion.descartarCambios).toHaveBeenCalledTimes(1);
        expect(ref.close).toHaveBeenCalledTimes(1);
      });

      it(`${nombre} pregunta si hay cambios y, si se cancela, el diálogo sigue abierto`, async () => {
        confirmacion.descartarCambios.mockReturnValue(of(false));
        await escribir('Aragón nuevo');

        cerrar();

        expect(confirmacion.descartarCambios).toHaveBeenCalledTimes(1);
        expect(ref.close).not.toHaveBeenCalled();
      });
    }

    it('otra tecla no cierra', () => {
      teclas.next({ key: 'a' });

      expect(ref.close).not.toHaveBeenCalled();
    });

    it('Escape o clic dos veces seguidas preguntan una sola vez', async () => {
      const respuesta = new Subject<boolean>();
      confirmacion.descartarCambios.mockReturnValue(respuesta);
      await escribir('Aragón nuevo');

      teclas.next({ key: 'Escape' });
      teclas.next({ key: 'Escape' });
      clicFuera.next();

      expect(confirmacion.descartarCambios).toHaveBeenCalledTimes(1);

      respuesta.next(false);
      teclas.next({ key: 'Escape' });
      expect(confirmacion.descartarCambios).toHaveBeenCalledTimes(2);
    });
  });

  describe('título editable', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('campos', [
        {
          nombre: 'nombre',
          etiqueta: 'Nombre',
          valor: 'Aragón',
          enTitulo: true,
          validaciones: [Validators.required],
          errores: { required: 'Escribe el nombre' },
        },
      ]);
      await fixture.whenStable();
    });

    it('escribir en el título enciende «Guardar»', async () => {
      expect(boton('Guardar').disabled).toBe(true);
      const titulo = html.querySelector<HTMLInputElement>('.c-dialogo__titulo-campo')!;
      titulo.value = 'Aragón nuevo';
      titulo.dispatchEvent(new Event('input'));
      await fixture.whenStable();

      expect(boton('Guardar').disabled).toBe(false);
    });
  });

  // jsdom no calcula posiciones, así que aquí se protege la estructura que hace posible la alineación:
  // todo va en la misma rejilla (l-columns, con align-items: end). Las medidas reales se comprueban en el navegador.
  describe('alineación de los campos', () => {
    it('los campos y los datos son celdas de la misma rejilla', () => {
      const rejilla = html.querySelector('.l-columns')!;
      const celdas = Array.from(html.querySelectorAll('.l-columns__area'));
      // Un dato desactivado y un campo editable comparten fila (el contenedor de los datos no pinta nada)
      expect(celdas.length).toBeGreaterThan(1);
      expect(celdas.every((celda) => celda.closest('.l-columns') === rejilla)).toBe(true);
    });

    it('«Borrar» y «Guardar» van en la misma fila, bajo los campos y sobre el contenido', () => {
      const acciones = html.querySelector('form > .l-extremo')!;
      expect(acciones.contains(boton('Borrar'))).toBe(true);
      expect(acciones.contains(boton('Guardar'))).toBe(true);
      // Orden en el documento: campos, fila de botones y, al final, el contenido
      const antes = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      expect(antes(html.querySelector('.l-columns')!, acciones)).toBe(true);
      expect(antes(acciones, html.querySelector('.l-flex__area--oculto-vacio')!)).toBe(true);
    });

    it('sin lista, su hueco queda vacío del todo, para que se oculte', () => {
      expect(html.querySelector('.l-flex__area--oculto-vacio')!.matches(':empty')).toBe(true);
    });

    it('los datos tienen el mismo aspecto que un campo, pero desactivados', () => {
      const dato = html.querySelector<HTMLInputElement>('[hgFormularioDatos] .c-input')!;
      expect(dato.disabled).toBe(true);
      expect(dato.closest('.l-columns__area')?.querySelector('.c-form__etiqueta')).toBeTruthy();
    });
  });
});
