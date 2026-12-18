import { Routes } from '@angular/router';

// Territorios es un menú desplegable con 3 páginas independientes, cada una con su URL.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'comunidades' },
  {
    path: 'comunidades',
    loadComponent: () => import('./comunidad-listado/comunidad-listado').then((m) => m.ComunidadListado),
  },
  {
    path: 'provincias',
    loadComponent: () => import('./provincia-listado/provincia-listado').then((m) => m.ProvinciaListado),
  },
  {
    path: 'municipios',
    loadComponent: () => import('./municipio-listado/municipio-listado').then((m) => m.MunicipioListado),
  },
];
