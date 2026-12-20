import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Confirmacion, DatosConfirmacion } from './confirmacion';

@Service()
export class ConfirmacionService {
  private readonly dialog = inject(MatDialog);

  confirmar(datos: DatosConfirmacion): Observable<boolean | undefined> {
    return this.dialog.open<Confirmacion, DatosConfirmacion, boolean>(Confirmacion, { data: datos, role: 'alertdialog' }).afterClosed();
  }

  confirmarDeshacerCambios(): Observable<boolean | undefined> {
    return this.confirmar({
      titulo: '¿Deshacer los cambios?',
      mensaje: 'Volverás a lo último que guardaste.',
      textoBoton: 'Deshacer cambios',
      textoBotonSecundario: 'Seguir editando',
    });
  }

  confirmarDescartarCambios(): Observable<boolean | undefined> {
    return this.confirmar({
      titulo: '¿Descartar los cambios?',
      mensaje: 'Se perderán los cambios que no has guardado.',
      textoBoton: 'Descartar',
      textoBotonSecundario: 'Seguir editando',
    });
  }
}
