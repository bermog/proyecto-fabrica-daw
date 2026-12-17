export const URL_API = '/api';

// Cuántos elementos tiene una página de un listado. La API lo pide y el paginador lo usa para contar.
export const TAMANO_PAGINA = 8;

export interface Pagina<T> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
