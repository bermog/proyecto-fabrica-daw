import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Provincia } from '../../../../api/territorios/provincia/provincia.model';
import { ProvinciaDialogo } from './provincia-dialogo';

@Service()
export class ProvinciaDialogoService {
  private readonly dialog = inject(MatDialog);

  // Emite cuando se cierra el diálogo: true si se ha borrado la provincia, undefined si no.
  // Con altura mínima y pegado arriba, para que no encoja ni se mueva cuando llegan los municipios.
  abrir(provincia: Provincia): Observable<boolean | undefined> {
    // 640px de ancho y 540px de alto mínimo, con los tokens de sistema.
    return this.dialog.open<ProvinciaDialogo, Provincia, boolean>(ProvinciaDialogo, { data: provincia, width: 'var(--hg-sys-width-21)', minHeight: 'var(--hg-sys-width-20)', position: { top: '5vh' } }).afterClosed();
  }
}
