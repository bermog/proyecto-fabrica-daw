import { HttpClient, httpResource } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_API } from './api';

// Las operaciones que comparten los servicios de la API. Cada servicio solo dice su recurso.
// T es el tipo de dato que maneja el servicio, como Comunidad.
export abstract class BaseCrud<T> {
  protected readonly http = inject(HttpClient);
  private readonly url: string;

  constructor(recurso: string) {
    this.url = `${URL_API}/${recurso}`;
  }

  listar() {
    return httpResource<T[]>(() => this.url);
  }

  // El id llega como función o señal, y se lee al hacer la petición.
  // Si la función devuelve undefined, todavía no se pide nada.
  leer(id: () => number | undefined) {
    return httpResource<T>(() => {
      const valor = id();
      if (valor === undefined) {
        return undefined;
      }
      return `${this.url}/${valor}`;
    });
  }

  crear(dato: T): Observable<T> {
    return this.http.post<T>(this.url, dato);
  }

  editar(id: number, cambios: Partial<T>): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, cambios);
  }

  borrar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
