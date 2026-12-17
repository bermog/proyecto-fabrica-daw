import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Confirmacion, DatosConfirmacion } from './confirmacion';

@Service()
export class ConfirmacionService {
  private readonly dialog = inject(MatDialog);

  // Emite true si se ha pulsado el botón de confirmar.
  confirmar(datos: DatosConfirmacion): Observable<boolean | undefined> {
    return this.dialog.open<Confirmacion, DatosConfirmacion, boolean>(Confirmacion, { data: datos, role: 'alertdialog', backdropClass: ['c-cortina', 'c-cortina--destacada'] }).afterClosed();
  }

  // La pregunta común al cerrar un diálogo con cambios: true si se descartan
  descartarCambios(): Observable<boolean | undefined> {
    return this.confirmar({
      titulo: '¿Descartar los cambios?',
      mensaje: 'Se perderán los cambios que no has guardado.',
      textoBoton: 'Descartar',
    });
  }
}
