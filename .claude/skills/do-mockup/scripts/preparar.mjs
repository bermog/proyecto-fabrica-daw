// Prepara la carpeta de un mockup en el escritorio: el CSS de la aplicación, su letra y el comparador.
// Uso, desde el repositorio: node preparar.mjs <tema-en-kebab-case>
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tema = process.argv[2] ?? '';
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(tema)) salir('El tema va en kebab-case y sin acentos, como buscador-comunidades.');

const raiz = ejecutar('git', 'rev-parse', '--show-toplevel');
const frontend = join(raiz, 'frontend');
const modulos = join(frontend, 'node_modules');
if (!existsSync(join(modulos, 'sass'))) salir(`Faltan las dependencias. Ejecuta npm ci en ${frontend}`);

const carpeta = join(escritorio(), `mockup_${tema}`);
if (existsSync(carpeta)) salir(`Ya existe ${carpeta}. No se ha tocado.`);

const sass = createRequire(join(frontend, 'package.json'))('sass');
const css = sass.compile(join(frontend, 'src', 'styles.scss'), { loadPaths: [modulos] }).css;

mkdirSync(join(carpeta, 'fuentes'), { recursive: true });
const letra = join(modulos, '@fontsource-variable', 'inter', 'files');
for (const fichero of readdirSync(letra).filter((f) => /^inter-latin(-ext)?-wght-normal\.woff2$/.test(f))) {
  copyFileSync(join(letra, fichero), join(carpeta, 'fuentes', fichero));
}
writeFileSync(join(carpeta, 'app.css'), css.replace(/url\(["']?[^"')]*\/([^/"')]+\.woff2)["']?\)/g, 'url("fuentes/$1")'));
copyFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'templates', 'index.html'), join(carpeta, 'index.html'));

console.log(`Carpeta preparada: ${carpeta}`);
console.log(readdirSync(carpeta).join('  '));

function escritorio() {
  if (process.platform === 'win32') {
    const ruta = ejecutar('powershell', '-NoProfile', '-Command', "[Console]::OutputEncoding=[Text.Encoding]::UTF8; [Environment]::GetFolderPath('Desktop')");
    if (ruta) return ruta;
  }
  return join(homedir(), 'Desktop');
}

function ejecutar(programa, ...argumentos) {
  return execFileSync(programa, argumentos, { encoding: 'utf8' }).trim();
}

function salir(mensaje) {
  console.error(`Error en ${basename(process.argv[1])}: ${mensaje}`);
  process.exit(1);
}
