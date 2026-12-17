import { HttpErrorResponse } from '@angular/common/http';

// El motivo del error que devuelve la API, o un texto genérico si no viene.
export function mensajeDeError(error: HttpErrorResponse): string {
  return error.error?.detail ?? 'No se ha podido completar la operación';
}
