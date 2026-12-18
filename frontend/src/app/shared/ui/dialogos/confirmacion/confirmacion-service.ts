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

  // true si se confirma perder lo escrito y no guardado.
  confirmarRestablecer(): Observable<boolean | undefined> {
    return this.confirmar({
      titulo: '¿Restablecer el formulario?',
      mensaje: 'Se perderá lo que has escrito y no has guardado.',
      textoBoton: 'Restablecer',
    });
  }

  // true si se confirma cerrar el diálogo descartando los cambios.
  confirmarDescartarCambios(): Observable<boolean | undefined> {
    return this.confirmar({
      titulo: '¿Descartar los cambios?',
      mensaje: 'Se perderán los cambios que no has guardado.',
      textoBoton: 'Descartar',
    });
  }
}
