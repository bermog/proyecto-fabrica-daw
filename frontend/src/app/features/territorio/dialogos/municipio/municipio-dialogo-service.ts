import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DatosMunicipioDialogo, MunicipioDialogo } from './municipio-dialogo';

@Service()
export class MunicipioDialogoService {
  private readonly dialog = inject(MatDialog);

  // Sin municipio abre el diálogo para crear uno (la misma pantalla que para editar, con los campos vacíos).
  // Con `provinciaId` (se abre desde su provincia) la lista sale con esa provincia elegida, igual que si se abriera desde su página.
  // Emite cuando se cierra el diálogo: true si se ha borrado el municipio, undefined si no.
  abrir(datos: DatosMunicipioDialogo = {}): Observable<boolean | undefined> {
    // 640px de ancho, con el token de sistema.
    return this.dialog.open<MunicipioDialogo, DatosMunicipioDialogo, boolean>(MunicipioDialogo, { data: datos, width: 'var(--hg-sys-width-15)' }).afterClosed();
  }
}
