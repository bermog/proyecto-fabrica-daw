import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./shared/common/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: 'territorios',
        loadChildren: () =>
          import('./features/territorio/paginas/territorio.routes').then((m) => m.routes),
      },
      {
        // Sección temporal, solo para enseñar la guía de estilos
        path: 'diseno',
        loadChildren: () =>
          import('./features/diseno/paginas/diseno.routes').then((m) => m.routes),
      },
      { path: '', pathMatch: 'full', redirectTo: 'territorios' },
    ],
  },
  // Una URL que no existe lleva a la pantalla de inicio
  { path: '**', redirectTo: 'territorios' },
];
