import { HttpClient, httpResource } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api';

// Las operaciones que comparten los servicios de la API. Cada servicio solo dice su recurso.
// T es el tipo de dato que devuelve y envía el servicio, como Comunidad.
export abstract class BaseCrud<T> {
  protected readonly http = inject(HttpClient);
  private readonly url: string;

  constructor(resource: string) {
    this.url = `${API_URL}/${resource}`;
  }

  list() {
    return httpResource<T[]>(() => this.url);
  }

  // El id llega como función o señal, y se lee al hacer la petición.
  // Si la función devuelve undefined, todavía no se pide nada.
  get(id: () => number | undefined) {
    return httpResource<T>(() => {
      const currentId = id();
      if (currentId === undefined) {
        return undefined;
      }
      return `${this.url}/${currentId}`;
    });
  }

  create(data: T): Observable<T> {
    return this.http.post<T>(this.url, this.toRequest(data));
  }

  update(id: number, data: T): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, this.toRequest(data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  protected toRequest(data: T): unknown {
    return data;
  }
}
