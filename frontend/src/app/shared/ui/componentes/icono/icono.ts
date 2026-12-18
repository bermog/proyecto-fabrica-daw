import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type NombreIcono =
  | 'mapa'
  | 'libro'
  | 'chevron_down'
  | 'chevron_up'
  | 'info'
  | 'aviso'
  | 'error'
  | 'close'
  | 'edit'
  | 'chevron_left'
  | 'chevron_right';

// Trazos de cada icono sobre una rejilla de 24 x 24
const TRAZOS: Record<NombreIcono, string> = {
  mapa: 'M9 3L3 5v16l6-2 6 2 6-2V3l-6 2zM9 3v16M15 5v16',
  libro: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11',
  chevron_down: 'M6 9l6 6 6-6',
  chevron_up: 'M6 15l6-6 6 6',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8v.01',
  aviso: 'M12 3L2 20h20zM12 10v4M12 17v.01',
  error: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9 9l6 6M15 9l-6 6',
  close: 'M6 6l12 12M18 6L6 18',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  chevron_left: 'M15 6l-6 6 6 6',
  chevron_right: 'M9 6l6 6-6 6',
};

// Icono de contorno. El elemento <hg-icono> es la caja que da el tamaño (clase c-icono) y el <svg> la llena
@Component({
  selector: 'hg-icono',
  template: `
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path [attr.d]="trazo()" />
    </svg>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icono {
  readonly nombre = input.required<NombreIcono>();

  protected readonly trazo = computed(() => TRAZOS[this.nombre()]);
}
