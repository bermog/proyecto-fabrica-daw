import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import localeEs from '@angular/common/locales/es';
import {
  ApplicationConfig,
  DEFAULT_CURRENCY_CODE,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialogConfig } from '@angular/material/dialog';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Los parámetros de la ruta, como :codigo, llegan a la página como inputs.
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    // Las opciones de todos los diálogos, escritas una sola vez. Se parte de las de Material
    // porque este valor las sustituye por completo.
    {
      provide: MAT_DIALOG_DEFAULT_OPTIONS,
      useValue: {
        ...new MatDialogConfig(),
        width: 'var(--hg-sys-width-19)', // 480px
        maxWidth: '90vw',
        autoFocus: 'dialog',
        panelClass: 'c-ventana',
        backdropClass: 'c-cortina',
        enterAnimationDuration: '0ms',
        exitAnimationDuration: '0ms',
      },
    },
    { provide: LOCALE_ID, useValue: 'es-ES' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' },
  ],
};
