import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./diseno/diseno').then((m) => m.Diseno),
  },
];
