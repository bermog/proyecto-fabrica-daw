import { HttpErrorResponse } from '@angular/common/http';
import { MensajeVista } from '../componentes/mensajes/mensajes';

const MENSAJE_GENERICO = 'No se ha podido completar la operación';

interface ErrorApi {
  field?: string;
  description: string;
}

// `field` solo viene en los errores de validación; sin él, el mensaje es de todo el formulario (campo null).
export function mensajesDeError(error: HttpErrorResponse): MensajeVista[] {
  const fallos: ErrorApi[] | undefined = error.error?.messages?.error;
  if (Array.isArray(fallos) && fallos.length > 0) {
    return fallos.map((e) => ({ campo: e.field ?? null, mensaje: e.description, tipo: 'error' }));
  }
  return [{ campo: null, mensaje: MENSAJE_GENERICO, tipo: 'error' }];
}
