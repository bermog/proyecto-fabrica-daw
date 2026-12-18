import { readdirSync, readFileSync } from 'node:fs';

/**
 * Regla de agents_wiki/frontend/architecture.md: una medida solo se escribe en s01_utilities/.
 * Los demás ficheros usan las variables --hg-*. Las medidas de la pantalla (vw, vh) no llevan token.
 */
const CARPETAS = ['src/app', 'src/styles'];
const CATALOGO = 'src/styles/s01_utilities/';

// `16px`, `.5rem`, `1.5em` y también `[style.width.px]`, la forma de Angular de escribirlo
const MEDIDA_A_MANO =
  /(?<![\w.]|\w-)(?:\d+\.?\d*|\.\d+)(?:px|rem|em)\b|\[style\.[\w-]+\.(?:px|rem|em)\]/gi;

/** Vacía los comentarios, que sí pueden decir «// 16px», sin cambiar el número de las líneas. */
function sinComentarios(texto: string): string {
  return texto
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (comentario) => comentario.replace(/[^\n]/g, ' '))
    .replace(/(^|\s)\/\/.*$/gm, '$1');
}

function medidasAMano(texto: string): string[] {
  return sinComentarios(texto)
    .split('\n')
    .flatMap((linea, i) =>
      [...linea.matchAll(MEDIDA_A_MANO)].map(([medida]) => `${i + 1} → ${medida}`),
    );
}

function ficheros(): string[] {
  return CARPETAS.flatMap((carpeta) =>
    readdirSync(carpeta, { recursive: true }).map(
      (ruta) => `${carpeta}/${ruta.replaceAll('\\', '/')}`,
    ),
  ).filter(
    (ruta) =>
      /\.(scss|css|html|ts)$/.test(ruta) &&
      !ruta.endsWith('.spec.ts') &&
      !ruta.startsWith(CATALOGO),
  );
}

describe('Medidas con token', () => {
  it('reconoce una medida a mano y deja pasar tokens, comentarios y medidas de la pantalla', () => {
    expect(medidasAMano('a {\n  width: 720px;\n  margin: 0 -.5rem;\n}')).toEqual([
      '2 → 720px',
      '3 → .5rem',
    ]);
    expect(medidasAMano('<p [style.width.px]="ancho">')).toEqual(['1 → [style.width.px]']);
    expect(
      medidasAMano('width: var(--hg-sys-width-16); // 720px\n/* 4px */\nmax-width: 90vw;'),
    ).toEqual([]);
  });

  it('ningún fichero fuera de s01_utilities/ escribe una medida a mano', () => {
    const rutas = ficheros();
    // Si las carpetas cambian de sitio, el test no debe pasar por no haber mirado nada
    expect(rutas.some((ruta) => ruta.startsWith('src/app/'))).toBe(true);
    expect(rutas.some((ruta) => ruta.startsWith('src/styles/'))).toBe(true);

    const encontradas = rutas.flatMap((ruta) =>
      medidasAMano(readFileSync(ruta, 'utf8')).map((medida) => `${ruta}:${medida}`),
    );
    expect(encontradas, 'Usa un token --hg-sys-* o añádelo al catálogo de s01_utilities/').toEqual(
      [],
    );
  });
});
