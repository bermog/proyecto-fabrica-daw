import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Municipio } from '../../../../api/territorios/municipio/municipio.model';
import { MunicipioDialogo } from './municipio-dialogo';

@Service()
export class MunicipioDialogoService {
  private readonly dialog = inject(MatDialog);

  // Emite cuando se cierra el diálogo: true si se ha borrado el municipio, undefined si no.
  abrir(municipio: Municipio): Observable<boolean | undefined> {
    // 640px de ancho, con el token de sistema.
    return this.dialog.open<MunicipioDialogo, Municipio, boolean>(MunicipioDialogo, { data: municipio, width: 'var(--hg-sys-width-21)', backdropClass: ['c-cortina', 'c-cortina--destacada'] }).afterClosed();
  }
}
