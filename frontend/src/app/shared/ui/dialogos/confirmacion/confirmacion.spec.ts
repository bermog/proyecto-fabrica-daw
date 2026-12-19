import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DatosConfirmacion, Confirmacion } from './confirmacion';

describe('Confirmacion', () => {
  const close = vi.fn();

  async function crear(datos: Partial<DatosConfirmacion> = {}) {
    close.mockClear();
    await TestBed.configureTestingModule({
      imports: [Confirmacion],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: { titulo: 'Título', mensaje: 'Mensaje', textoBoton: 'Aceptar', ...datos },
        },
        { provide: MatDialogRef, useValue: { close } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Confirmacion);
    await fixture.whenStable();
    const botones = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
    const principal = botones[botones.length - 1];
    const secundario = botones[botones.length - 2];
    return { fixture, secundario, principal };
  }

  it('should create', async () => {
    const { fixture } = await crear();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sin textoBotonSecundario, el botón secundario dice «Cancelar»', async () => {
    const { secundario } = await crear();
    expect(secundario.textContent?.trim()).toBe('Cancelar');
  });

  it('con textoBotonSecundario, el botón secundario dice ese texto', async () => {
    const { secundario } = await crear({ textoBotonSecundario: 'Seguir editando' });
    expect(secundario.textContent?.trim()).toBe('Seguir editando');
  });

  it('el secundario cierra con false y el principal con true', async () => {
    const { secundario, principal } = await crear();
    secundario.click();
    expect(close).toHaveBeenLastCalledWith(false);
    principal.click();
    expect(close).toHaveBeenLastCalledWith(true);
  });
});
