import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Confirmacion, DatosConfirmacion } from './confirmacion';

@Service()
export class ConfirmacionService {
  private readonly dialog = inject(MatDialog);

  // Emite true si se ha pulsado el botón de confirmar.
  confirmar(datos: DatosConfirmacion): Observable<boolean | undefined> {
    return this.dialog.open<Confirmacion, DatosConfirmacion, boolean>(Confirmacion, { data: datos, role: 'alertdialog' }).afterClosed();
  }

  // true si se confirma deshacer los cambios y volver a lo último guardado.
  confirmarDeshacerCambios(): Observable<boolean | undefined> {
    return this.confirmar({
      titulo: '¿Deshacer los cambios?',
      mensaje: 'Volverás a lo último que guardaste.',
      textoBoton: 'Deshacer cambios',
      textoBotonSecundario: 'Seguir editando',
    });
  }

  // true si se confirma cerrar el diálogo descartando los cambios.
  confirmarDescartarCambios(): Observable<boolean | undefined> {
    return this.confirmar({
      titulo: '¿Descartar los cambios?',
      mensaje: 'Se perderán los cambios que no has guardado.',
      textoBoton: 'Descartar',
      textoBotonSecundario: 'Seguir editando',
    });
  }
}
