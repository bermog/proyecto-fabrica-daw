import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DatosFormularioDialogo, FormularioDialogo } from './formulario-dialogo';

@Service()
export class FormularioDialogoService {
  private readonly dialog = inject(MatDialog);

  // Devuelve true si se ha guardado. Su cortina se ve aunque haya otro diálogo detrás: así destaca el pequeño.
  abrir(datos: DatosFormularioDialogo): Observable<boolean | undefined> {
    return this.dialog.open<FormularioDialogo, DatosFormularioDialogo, boolean>(FormularioDialogo, { data: datos, backdropClass: ['c-cortina', 'c-cortina--destacada'] }).afterClosed();
  }
}
