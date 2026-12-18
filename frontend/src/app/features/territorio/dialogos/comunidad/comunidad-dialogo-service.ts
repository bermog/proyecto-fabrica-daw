import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ComunidadDialogo, DatosComunidadDialogo } from './comunidad-dialogo';

@Service()
export class ComunidadDialogoService {
  private readonly dialog = inject(MatDialog);

  // Sin comunidad abre el diálogo para crear una: es la misma pantalla que para editar, con los campos vacíos.
  // Emite cuando se cierra el diálogo: true si se ha borrado la comunidad, undefined si no.
  // Con altura mínima y pegado arriba, para que no encoja ni se mueva cuando llegan las provincias.
  abrir(datos: DatosComunidadDialogo = {}): Observable<boolean | undefined> {
    // 640px de ancho y 540px de alto mínimo, con los tokens de sistema.
    return this.dialog.open<ComunidadDialogo, DatosComunidadDialogo, boolean>(ComunidadDialogo, { data: datos, width: 'var(--hg-sys-width-15)', minHeight: 'var(--hg-sys-width-14)', position: { top: '5vh' } }).afterClosed();
  }
}
