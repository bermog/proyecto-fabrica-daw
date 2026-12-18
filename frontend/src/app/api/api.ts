export const API_URL = '/api';

// Cuántos elementos tiene una página de la tabla de un diálogo (los municipios de una provincia). La API lo pide y el paginador lo usa para contar.
export const PAGE_SIZE = 8;

// Y de la tabla de una página de listado (Provincias, Municipios), que es más grande.
export const PAGE_SIZE_LISTADO = 10;

export interface Pagina<T> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
