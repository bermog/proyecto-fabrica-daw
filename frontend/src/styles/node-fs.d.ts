// Lo único de Node que usan los tests de estilos: evita instalar @types/node.
declare module 'node:fs' {
  export function readdirSync(carpeta: string, opciones: { recursive: true }): string[];
  export function readFileSync(fichero: string, codificacion: 'utf8'): string;
}
