import { leerCampo } from './leer-campo';

export interface Orden {
  campo: string;
  sentido: 'asc' | 'desc';
}

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

export function ordenar<T extends object>(filas: T[], orden: Orden | null): T[] {
  if (!orden) {
    return filas;
  }
  const signo = orden.sentido === 'asc' ? 1 : -1;
  // La misma lectura que usa la tabla al pintar, para que se ordene por lo que se ve.
  const clave = (fila: T) => String(leerCampo(fila, orden.campo) ?? '');
  return [...filas].sort((a, b) => signo * collator.compare(clave(a), clave(b)));
}
