import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DatosMunicipioDialogo, MunicipioDialogo } from './municipio-dialogo';

@Service()
export class MunicipioDialogoService {
  private readonly dialog = inject(MatDialog);

  abrir(datos: DatosMunicipioDialogo = {}): Observable<boolean | undefined> {
    return this.dialog.open<MunicipioDialogo, DatosMunicipioDialogo, boolean>(MunicipioDialogo, { data: datos, width: 'var(--hg-sys-width-15)' }).afterClosed();
  }
}
