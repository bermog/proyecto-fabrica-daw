import { HttpClient, httpResource } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL, ApiResponse } from './api';

export abstract class BaseCrud<T> {
  protected readonly http = inject(HttpClient);
  private readonly url: string;

  constructor(resource: string) {
    this.url = `${API_URL}/${resource}`;
  }

  list() {
    return httpResource<ApiResponse<T[]>>(() => this.url);
  }

  // Si el id es undefined, todavía no se pide nada.
  get(id: () => number | undefined) {
    return httpResource<ApiResponse<T>>(() => {
      const currentId = id();
      if (currentId === undefined) {
        return undefined;
      }
      return `${this.url}/${currentId}`;
    });
  }

  create(data: T): Observable<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(this.url, this.toRequest(data));
  }

  update(id: number, data: T): Observable<ApiResponse<T>> {
    return this.http.put<ApiResponse<T>>(`${this.url}/${id}`, this.toRequest(data));
  }

  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.url}/${id}`);
  }

  protected toRequest(data: T): unknown {
    return data;
  }
}
