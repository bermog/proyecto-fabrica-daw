import { Component, computed, model } from '@angular/core';
import { Boton } from '../boton/boton';
import { Icono, NombreIcono } from '../icono/icono';

export type TipoMensaje = 'info' | 'warning' | 'error';

// Un mensaje para el usuario. Es estructuralmente igual al del contrato de la API (campo, mensaje y tipo),
// pero shared/ui no puede importar de api/.
export interface MensajeVista {
  // El campo al que se refiere, o null si es de todo el formulario
  campo: string | null;
  mensaje: string;
  tipo: TipoMensaje;
}

const ICONOS: Record<TipoMensaje, NombreIcono> = { info: 'info', warning: 'aviso', error: 'error' };

// Panel de mensajes de un formulario. Sin mensajes no se pinta nada. No desaparece solo: la × vacía la lista.
@Component({
  selector: 'hg-mensajes',
  imports: [Icono, Boton],
  templateUrl: './mensajes.html',
  host: { class: 'l-contents' },
})
export class Mensajes {
  readonly mensajes = model<MensajeVista[]>([]);

  // El panel toma el color del mensaje más grave.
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
