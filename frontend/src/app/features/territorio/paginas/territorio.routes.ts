import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./comunidad-listado/comunidad-listado').then((m) => m.ComunidadListado),
  },
];
