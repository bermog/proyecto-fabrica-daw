import { HttpErrorResponse } from '@angular/common/http';
import { mensajesDeError } from './mensaje-de-error';

function errorDeApi(status: number, error: unknown[]) {
  return new HttpErrorResponse({ status, error: { data: null, messages: { error } } });
}

describe('mensajesDeError', () => {
  it('un 400 con errores de validación da un mensaje por campo', () => {
    const error = errorDeApi(400, [
      { code: 'VALIDATION', field: 'nombre', description: 'no puede estar vacío' },
      { code: 'VALIDATION', field: 'codigo', description: 'tiene que tener 2 dígitos' },
    ]);
    expect(mensajesDeError(error)).toEqual([
      { campo: 'nombre', mensaje: 'no puede estar vacío', tipo: 'error' },
      { campo: 'codigo', mensaje: 'tiene que tener 2 dígitos', tipo: 'error' },
    ]);
  });

  it('un 409 sin field da un mensaje de todo el formulario', () => {
    const error = errorDeApi(409, [{ code: 'CODIGO_ALREADY_EXISTS', description: 'Ya existe una comunidad con el código 01' }]);
    expect(mensajesDeError(error)).toEqual([
      { campo: null, mensaje: 'Ya existe una comunidad con el código 01', tipo: 'error' },
    ]);
  });

  it('un 500 enseña la description con su referencia', () => {
    const error = errorDeApi(500, [{ code: 'INTERNAL_ERROR', description: 'Error inesperado. Referencia: 1a2b3c' }]);
    expect(mensajesDeError(error)).toEqual([
      { campo: null, mensaje: 'Error inesperado. Referencia: 1a2b3c', tipo: 'error' },
    ]);
  });

  it('sin cuerpo da el mensaje genérico', () => {
    expect(mensajesDeError(new HttpErrorResponse({ status: 500 }))).toEqual([
      { campo: null, mensaje: 'No se ha podido completar la operación', tipo: 'error' },
    ]);
  });
});
