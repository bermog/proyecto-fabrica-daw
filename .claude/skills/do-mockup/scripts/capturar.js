() => {
  const quitar = /<!--.*?-->| _ng(host|content)-[\w-]+=""| ng-version="[^"]*"/g;
  const cuerpo = document.body.cloneNode(true);
  cuerpo.querySelectorAll('script, router-outlet').forEach((e) => e.remove());
  cuerpo.querySelectorAll('a[href]').forEach((e) => e.setAttribute('href', '#'));
  document.querySelectorAll('input, select, textarea').forEach((e, i) => {
    const copia = cuerpo.querySelectorAll('input, select, textarea')[i];
    if (e.type === 'checkbox' || e.type === 'radio') copia.toggleAttribute('checked', e.checked);
    else if (e.tagName === 'SELECT') [...copia.options].forEach((o, n) => o.toggleAttribute('selected', n === e.selectedIndex));
    else if (e.tagName === 'TEXTAREA') copia.textContent = e.value;
    else copia.setAttribute('value', e.value);
  });
  const estilos = [...document.head.querySelectorAll('style')].map((e) => e.textContent).join('\n');
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Ahora</title>
  <style>${estilos}</style>
  <link rel="stylesheet" href="app.css">
</head>
<body class="${document.body.className}">
${cuerpo.innerHTML.replace(quitar, '')}
</body>
</html>`;
}
