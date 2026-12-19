import { Provincia } from '../provincia/provincia.model';

export interface Municipio {
  id?: number;
  codigo?: string;
  nombre: string;
  provincia: Provincia;
}
