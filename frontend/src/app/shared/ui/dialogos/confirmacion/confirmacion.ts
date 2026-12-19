import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Dialogo } from '../../componentes/dialogo/dialogo';
import { Boton } from '../../componentes/boton/boton';

export interface DatosConfirmacion {
  titulo: string;
  mensaje: string;
  textoBoton: string;
  textoBotonSecundario?: string;
}

@Component({
  imports: [Dialogo, Boton],
  templateUrl: './confirmacion.html',
})
export class Confirmacion {
  protected readonly datos = inject<DatosConfirmacion>(MAT_DIALOG_DATA);
  protected readonly ref = inject<MatDialogRef<Confirmacion, boolean>>(MatDialogRef);
}
