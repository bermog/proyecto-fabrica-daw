import { Provincia } from '../provincia/provincia.model';

export interface Municipio {
  id?: number;
  // En un alta puede faltar: lo genera la API.
  codigo?: string;
  nombre: string;
  provincia: Provincia;
}
