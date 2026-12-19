import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ComunidadDialogo, DatosComunidadDialogo } from './comunidad-dialogo';

@Service()
export class ComunidadDialogoService {
  private readonly dialog = inject(MatDialog);

  // Con altura mínima y pegado arriba, para que no encoja ni se mueva cuando llegan las provincias.
  abrir(datos: DatosComunidadDialogo = {}): Observable<boolean | undefined> {
    return this.dialog.open<ComunidadDialogo, DatosComunidadDialogo, boolean>(ComunidadDialogo, { data: datos, width: 'var(--hg-sys-width-15)', minHeight: 'var(--hg-sys-width-14)', position: { top: '5vh' } }).afterClosed();
  }
}
