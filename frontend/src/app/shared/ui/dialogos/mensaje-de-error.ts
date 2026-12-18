import { HttpErrorResponse } from '@angular/common/http';
import { MensajeVista, TipoMensaje } from '../componentes/mensajes/mensajes';

const TIPOS: TipoMensaje[] = ['info', 'warning', 'error'];
const MENSAJE_GENERICO = 'No se ha podido completar la operación';

// Convierte la respuesta de error de la API en la lista de mensajes de hg-mensajes:
// - un 400 con `errores: [{campo, mensaje, tipo?}]` da un mensaje por cada uno;
// - cualquier otro error con `detail` da un mensaje de todo el formulario (campo null);
// - sin nada de eso, un mensaje genérico.
// Hoy la API no manda `tipo`: sin él, el mensaje es un `error`. Cuando lo mande, se respeta.
export function mensajesDeError(error: HttpErrorResponse): MensajeVista[] {
  const cuerpo = error.error;
  const errores: unknown = cuerpo?.errores;
  if (Array.isArray(errores) && errores.length > 0) {
    return errores.map((e) => ({
      campo: typeof e.campo === 'string' ? e.campo : null,
      mensaje: String(e.mensaje ?? MENSAJE_GENERICO),
      tipo: TIPOS.includes(e.tipo) ? e.tipo : 'error',
    }));
  }
  return [{ campo: null, mensaje: cuerpo?.detail ?? MENSAJE_GENERICO, tipo: 'error' }];
}
