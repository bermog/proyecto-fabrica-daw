// `campo` llega como texto desde el HTML, y fila["provincia.nombre"] no entra en el padre: hay que bajar nivel a nivel.
export function leerCampo(fila: unknown, campo: string): unknown {
  return campo
    .split('.')
    .reduce<unknown>((valor, clave) => (valor as Record<string, unknown> | null | undefined)?.[clave], fila);
}
