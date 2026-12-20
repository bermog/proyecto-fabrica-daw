import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DatosProvinciaDialogo, ProvinciaDialogo } from './provincia-dialogo';

@Service()
export class ProvinciaDialogoService {
  private readonly dialog = inject(MatDialog);

  // Con altura mínima y pegado arriba, para que no encoja ni se mueva cuando llegan los municipios.
  abrir(datos: DatosProvinciaDialogo = {}): Observable<boolean | undefined> {
    return this.dialog.open<ProvinciaDialogo, DatosProvinciaDialogo, boolean>(ProvinciaDialogo, { data: datos, width: 'var(--hg-sys-width-15)', minHeight: 'var(--hg-sys-width-14)', position: { top: '5vh' } }).afterClosed();
  }
}
