import { leerCampo } from './leer-campo';

describe('leerCampo', () => {
  const abiego = { nombre: 'Abiego', provincia: { nombre: 'Huesca', comunidad: { nombre: 'Aragón' } } };

  it('lee un campo de la fila', () => {
    expect(leerCampo(abiego, 'nombre')).toBe('Abiego');
  });

  it('lee un campo del padre y del padre del padre con puntos', () => {
    expect(leerCampo(abiego, 'provincia.nombre')).toBe('Huesca');
    expect(leerCampo(abiego, 'provincia.comunidad.nombre')).toBe('Aragón');
  });

  it('si falta el padre o el campo no existe, da undefined sin fallar', () => {
    expect(leerCampo({ nombre: 'Abiego' }, 'provincia.comunidad.nombre')).toBeUndefined();
    expect(leerCampo({ nombre: 'Abiego', provincia: null }, 'provincia.nombre')).toBeUndefined();
    expect(leerCampo(abiego, 'provincia.noExiste')).toBeUndefined();
  });
});
