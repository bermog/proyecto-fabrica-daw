import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Comunidad } from '../../../../api/territorios/comunidad/comunidad.model';
import { ComunidadDialogo } from './comunidad-dialogo';

@Service()
export class ComunidadDialogoService {
  private readonly dialog = inject(MatDialog);

  // Emite cuando se cierra el diálogo: true si se ha borrado la comunidad, undefined si no.
  // Con altura mínima y pegado arriba, para que no encoja ni se mueva cuando llegan las provincias.
  abrir(comunidad: Comunidad): Observable<boolean | undefined> {
    // 640px de ancho y 540px de alto mínimo, con los tokens de sistema.
    return this.dialog.open<ComunidadDialogo, Comunidad, boolean>(ComunidadDialogo, { data: comunidad, width: 'var(--hg-sys-width-23)', minHeight: 'var(--hg-sys-width-22)', position: { top: '5vh' } }).afterClosed();
  }
}
