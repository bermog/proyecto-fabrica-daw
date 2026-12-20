import { Component, computed, model } from '@angular/core';
import { Boton } from '../boton/boton';
import { Icono, NombreIcono } from '../icono/icono';

export type TipoMensaje = 'info' | 'warning' | 'error';

// shared/ui no puede importar de api/ y copia su forma.
export interface MensajeVista {
  campo: string | null;
  mensaje: string;
  tipo: TipoMensaje;
}

const ICONOS: Record<TipoMensaje, NombreIcono> = { info: 'info', warning: 'aviso', error: 'error' };

@Component({
  selector: 'hg-mensajes',
  imports: [Icono, Boton],
  templateUrl: './mensajes.html',
  host: { class: 'l-contents' },
})
export class Mensajes {
  readonly mensajes = model<MensajeVista[]>([]);

  protected readonly tipoPanel = computed<TipoMensaje>(() => {
    const tipos = this.mensajes().map((m) => m.tipo);
    if (tipos.includes('error')) return 'error';
    if (tipos.includes('warning')) return 'warning';
    return 'info';
  });

  protected icono(tipo: TipoMensaje): NombreIcono {
    return ICONOS[tipo];
  }

  protected vaciar(): void {
    this.mensajes.set([]);
  }
}
