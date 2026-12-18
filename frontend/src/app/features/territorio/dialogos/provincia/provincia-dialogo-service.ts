import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DatosProvinciaDialogo, ProvinciaDialogo } from './provincia-dialogo';

@Service()
export class ProvinciaDialogoService {
  private readonly dialog = inject(MatDialog);

  // Sin provincia abre el diálogo para crear una (la misma pantalla que para editar, con los campos vacíos).
  // Con `comunidadId` (se abre desde su comunidad) la lista sale con esa comunidad elegida, igual que si se abriera desde su página.
  // Emite cuando se cierra el diálogo: true si se ha borrado la provincia, undefined si no.
  // Con altura mínima y pegado arriba, para que no encoja ni se mueva cuando llegan los municipios.
  abrir(datos: DatosProvinciaDialogo = {}): Observable<boolean | undefined> {
    // 640px de ancho y 540px de alto mínimo, con los tokens de sistema.
    return this.dialog.open<ProvinciaDialogo, DatosProvinciaDialogo, boolean>(ProvinciaDialogo, { data: datos, width: 'var(--hg-sys-width-15)', minHeight: 'var(--hg-sys-width-14)', position: { top: '5vh' } }).afterClosed();
  }
}
