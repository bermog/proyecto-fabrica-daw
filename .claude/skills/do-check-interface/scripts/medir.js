window.medirPantalla = () => {
  const lienzo = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const colores = new Map();
  const rgba = (css) => {
    if (!colores.has(css)) {
      lienzo.clearRect(0, 0, 1, 1);
      lienzo.fillStyle = css;
      lienzo.fillRect(0, 0, 1, 1);
      colores.set(css, [...lienzo.getImageData(0, 0, 1, 1).data]);
    }
    return colores.get(css);
  };
  const luz = (c) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const fondo = (e) => {
    for (; e; e = e.parentElement) {
      const c = rgba(getComputedStyle(e).backgroundColor);
      if (c[3] === 255) return c;
    }
    return [255, 255, 255, 255];
  };
  const contraste = (e, estilo) => {
    const [a, b] = [luz(rgba(estilo.color)), luz(fondo(e))].sort((x, y) => y - x);
    return Math.round(((a + 0.05) / (b + 0.05)) * 10) / 10;
  };
  const n = (v) => Math.round(v * 10) / 10;
  const indices = new Map();
  const elementos = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName !== 'svg') continue;
    if (['SCRIPT', 'STYLE', 'ROUTER-OUTLET'].includes(e.tagName)) continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    if (r.bottom <= 0 || r.right <= 0 || r.top >= innerHeight || r.left >= innerWidth) continue;
    const s = getComputedStyle(e);
    let padre = e.parentElement;
    while (padre && !indices.has(padre)) padre = padre.parentElement;
    indices.set(e, elementos.length);
    const texto = [...e.childNodes].filter((h) => h.nodeType === 3).map((h) => h.data.trim()).filter(Boolean).join(' ');
    elementos.push({
      padre: padre ? indices.get(padre) : -1,
      etiqueta: e.tagName.toLowerCase(),
      clases: [...e.classList].filter((c) => !c.startsWith('ng-')).join(' '),
      texto: (texto || e.getAttribute('aria-label') || e.getAttribute('placeholder') || '').slice(0, 80),
      caja: [n(r.left), n(r.top), n(r.width), n(r.height)],
      estilo: {
        'tamaño de letra': s.fontSize, 'grosor de letra': s.fontWeight, interlineado: s.lineHeight, 'color de texto': rgba(s.color).join(' '),
        fondo: rgba(s.backgroundColor).join(' '), borde: s.borderWidth, 'color de borde': s.borderWidth === '0px' ? '' : rgba(s.borderColor.split(/ (?=rgb|okl|color)/)[0]).join(' '),
        radio: s.borderRadius, relleno: s.padding, sombra: s.boxShadow, 'alineación de texto': s.textAlign,
      },
      cortado: ['hidden', 'clip'].includes(s.overflowX) && e.scrollWidth > e.clientWidth + 1 && !!e.textContent.trim(),
      fuera: r.right > innerWidth + 1,
      contraste: texto && !e.matches(':disabled') ? contraste(e, s) : null,
      grande: parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700),
    });
  }
  return { ventana: [innerWidth, innerHeight], url: location.pathname, elementos };
};
