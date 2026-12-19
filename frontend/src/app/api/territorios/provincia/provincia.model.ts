import { Comunidad } from '../comunidad/comunidad.model';

export interface Provincia {
  id?: number;
  codigo?: string;
  nombre: string;
  comunidad: Comunidad;
}
