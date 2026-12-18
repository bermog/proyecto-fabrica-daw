import { ordenar } from './orden';

interface Fila {
  codigo: string;
  nombre: string;
}

describe('ordenar', () => {
  const filas: Fila[] = [
    { codigo: '39', nombre: 'Cantabria' },
    { codigo: '02', nombre: 'Albacete' },
    { codigo: '22', nombre: 'Huesca' },
  ];

  it('sin orden devuelve las filas tal cual', () => {
    expect(ordenar(filas, null)).toEqual(filas);
  });

  it('ordena por un campo en los dos sentidos sin tocar la lista original', () => {
    expect(ordenar(filas, { campo: 'nombre', sentido: 'asc' }).map((f) => f.nombre)).toEqual(['Albacete', 'Cantabria', 'Huesca']);
    expect(ordenar(filas, { campo: 'codigo', sentido: 'desc' }).map((f) => f.codigo)).toEqual(['39', '22', '02']);
    expect(filas[0].nombre).toBe('Cantabria');
  });
});
