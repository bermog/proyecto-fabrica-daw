import { HttpErrorResponse } from '@angular/common/http';
import { mensajesDeError } from './mensaje-de-error';

describe('mensajesDeError', () => {
  it('un 400 con errores da un mensaje por campo, de tipo error si la API no dice el tipo', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        detail: 'Revisa los campos indicados.',
        errores: [
          { campo: 'nombre', mensaje: 'no puede estar vacío' },
          { campo: 'codigo', mensaje: 'tiene que tener 2 dígitos' },
        ],
      },
    });
    expect(mensajesDeError(error)).toEqual([
      { campo: 'nombre', mensaje: 'no puede estar vacío', tipo: 'error' },
      { campo: 'codigo', mensaje: 'tiene que tener 2 dígitos', tipo: 'error' },
    ]);
  });

  it('respeta el tipo cuando la API lo manda y el campo puede ser null', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { errores: [{ campo: null, mensaje: 'Plazo cerrado', tipo: 'warning' }] },
    });
    expect(mensajesDeError(error)).toEqual([{ campo: null, mensaje: 'Plazo cerrado', tipo: 'warning' }]);
  });

  it('un error con detail da un mensaje de todo el formulario', () => {
    const error = new HttpErrorResponse({ status: 409, error: { detail: 'Ya existe una comunidad con el código 01' } });
    expect(mensajesDeError(error)).toEqual([{ campo: null, mensaje: 'Ya existe una comunidad con el código 01', tipo: 'error' }]);
  });

  it('sin cuerpo da un mensaje genérico', () => {
    expect(mensajesDeError(new HttpErrorResponse({ status: 500 }))).toEqual([
      { campo: null, mensaje: 'No se ha podido completar la operación', tipo: 'error' },
    ]);
  });
});
