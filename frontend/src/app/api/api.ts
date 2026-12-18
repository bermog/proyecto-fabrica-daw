export const API_URL = '/api';

// Cuántos elementos tiene una página de un listado. La API lo pide y el paginador lo usa para contar.
export const PAGE_SIZE = 8;

export interface Pagina<T> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
