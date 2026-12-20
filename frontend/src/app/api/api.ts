export const API_URL = '/api';

// Cuántos elementos tiene una página de la tabla de un diálogo (los municipios de una provincia). La API lo pide y el paginador lo usa para contar.
export const PAGE_SIZE = 8;

export const PAGE_SIZE_LISTADO = 10;

// La forma de toda respuesta de la API. `messages` solo va si hay algo que decir y `pagination`, en los listados paginados.
export interface ApiResponse<T> {
  data: T;
  messages?: Messages;
  pagination?: Pagination;
}

export interface Messages {
  info?: string;
  error?: ErrorMessage[];
}

export interface ErrorMessage {
  code: string;
  field?: string;
  description: string;
}

export interface Pagination {
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
