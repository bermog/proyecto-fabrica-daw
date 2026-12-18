import { Comunidad } from '../comunidad/comunidad.model';

export interface Provincia {
  id?: number;
  // En un alta puede faltar: lo genera la API.
  codigo?: string;
  nombre: string;
  comunidad: Comunidad;
}
