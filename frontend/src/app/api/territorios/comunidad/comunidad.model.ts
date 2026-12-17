export interface Comunidad {
  // Lo pone la API: un alta no lo lleva.
  id?: number;
  // En un alta puede faltar: lo genera la API.
  codigo?: string;
  nombre: string;
}
