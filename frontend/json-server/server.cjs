const path = require('node:path');
const jsonServer = require('json-server');
const rutas = require('./routes.json');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));

// Como el backend: un padre que no existe es un 404.
const padres = {
  comunidades: { clave: 'comunidadId', nombre: 'la comunidad' },
  provincias: { clave: 'provinciaId', nombre: 'la provincia' },
};
// Responde el 404 y devuelve true si no hay ningún padre con ese id.
function faltaPadre(res, recurso, id) {
  if (router.db.get(recurso).find({ id: Number(id) }).value()) {
    return false;
  }
  const detail = `No existe ${padres[recurso].nombre} con id ${id}`;
  res.status(404).json({ title: 'No encontrado', status: 404, detail });
  return true;
}

server.use(jsonServer.defaults());
// Al pedir las provincias o los municipios de un padre. Va antes de reescribir las rutas.
server.get(['/api/comunidades/:id/provincias', '/api/provincias/:id/municipios'], (req, res, next) => {
  const [, , recurso] = req.path.split('/');
  if (!faltaPadre(res, recurso, req.params.id)) {
    next();
  }
});
// Páginas: el contrato usa page (desde 0) y size, y json-server usa _page (desde 1) y _limit.
server.get(['/api/municipios', '/api/provincias/:id/municipios'], (req, res, next) => {
  res.locals.pagina = { number: Number(req.query.page ?? 0), size: Number(req.query.size ?? 20) };
  // Con ?page=1 en la URL, la regla anidada de routes.json no la reconoce, así que se quita.
  req.url = req.path;
  next();
});

server.use(jsonServer.rewriter(rutas));

server.use((req, res, next) => {
  if (res.locals.pagina) {
    req.query._page = res.locals.pagina.number + 1;
    req.query._limit = res.locals.pagina.size;
  }
  next();
});

// Error con el mismo formato que el backend.
function conflicto(res, detail) {
  res.status(409).json({ title: 'Operación no permitida', status: 409, detail });
}

// Ordenar por código los listados, también los de páginas, como el contrato.
server.use((req, res, next) => {
  if (req.method === 'GET' && /^\/(comunidades|provincias|municipios)$/.test(req.path)) {
    req.query._sort = 'codigo';
    req.query._order = 'asc';
  }
  next();
});

// Como el backend: el código no se repite, ni en un alta ni al cambiarlo.
const nombres = { comunidades: 'la comunidad', provincias: 'la provincia', municipios: 'el municipio' };
server.use(jsonServer.bodyParser);
// Al crear o editar una provincia o un municipio, su padre tiene que existir.
const padreDe = { provincias: 'comunidades', municipios: 'provincias' };
server.use((req, res, next) => {
  const [, recurso] = req.path.split('/');
  const padre = padreDe[recurso];
  if ((req.method === 'POST' || req.method === 'PUT') && padre) {
    const id = req.body?.[padres[padre].clave];
    if (id !== undefined && faltaPadre(res, padre, id)) {
      return;
    }
  }
  next();
});
// Como el backend: un alta sin código recibe el siguiente al último. El de un municipio, entre los
// que empiezan por el código de su provincia.
server.use((req, res, next) => {
  const [, recurso] = req.path.split('/');
  if (req.method !== 'POST' || !nombres[recurso] || req.body.codigo) {
    next();
    return;
  }
  let prefijo = '';
  if (recurso === 'municipios') {
    prefijo = router.db.get('provincias').find({ id: Number(req.body.provinciaId) }).value()?.codigo ?? '';
  }
  // Cuántas cifras van detrás del prefijo: 2 en comunidad y provincia, 3 en municipio.
  const cifras = recurso === 'municipios' ? 3 : 2;
  const ultimo = router.db
    .get(recurso)
    .value()
    .map((territorio) => territorio.codigo)
    .filter((codigo) => codigo.startsWith(prefijo))
    .sort()
    .at(-1);
  const numero = ultimo ? Number(ultimo.slice(prefijo.length)) + 1 : 1;
  const siguiente = String(numero).padStart(cifras, '0');
  if (siguiente.length > cifras) {
    conflicto(res, `No hay un código después de ${ultimo}: indica un código libre`);
    return;
  }
  req.body.codigo = prefijo + siguiente;
  next();
});
server.use((req, res, next) => {
  const [, recurso, id] = req.path.split('/');
  const codigo = req.body?.codigo;
  if ((req.method === 'POST' || req.method === 'PUT') && codigo && nombres[recurso]) {
    const otro = router.db.get(recurso).find({ codigo }).value();
    if (otro && otro.id !== Number(id)) {
      conflicto(res, `Ya existe ${nombres[recurso]} ${codigo}`);
      return;
    }
  }
  next();
});

// Como el backend: no se borra en cascada. Una comunidad con provincias, o una provincia con
// municipios, se rechaza con un 409 y el mismo formato de error (title y detail).
const dependientes = {
  comunidades: { recurso: 'provincias', clave: 'comunidadId', detail: 'La comunidad tiene provincias' },
  provincias: { recurso: 'municipios', clave: 'provinciaId', detail: 'La provincia tiene municipios' },
};
server.use((req, res, next) => {
  const [, recurso, id] = req.path.split('/');
  const regla = dependientes[recurso];
  if (req.method === 'DELETE' && regla && id) {
    const hijo = router.db.get(regla.recurso).find({ [regla.clave]: Number(id) }).value();
    if (hijo) {
      conflicto(res, regla.detail);
      return;
    }
  }
  next();
});

router.render =(req, res) => {
  if (!res.locals.pagina) {
    res.jsonp(res.locals.data);
    return;
  }
  const { number, size } = res.locals.pagina;
  const totalElements = Number(res.get('X-Total-Count'));
  const totalPages = Math.ceil(totalElements / size);
  res.jsonp({ content: res.locals.data, page: { size, number, totalElements, totalPages } });
};

server.use(router);
const puerto = process.env.PORT ?? 3000;
server.listen(puerto, () => console.log(`json-server en http://localhost:${puerto}`));
