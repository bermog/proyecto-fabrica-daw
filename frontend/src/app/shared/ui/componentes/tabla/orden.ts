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
  const clave = (fila: T) => String((fila as Record<string, unknown>)[orden.campo] ?? '');
  return [...filas].sort((a, b) => signo * collator.compare(clave(a), clave(b)));
}
