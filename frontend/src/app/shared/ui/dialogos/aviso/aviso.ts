import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Dialogo } from '../../componentes/dialogo/dialogo';
import { Boton } from '../../componentes/boton/boton';

export interface DatosAviso {
  titulo: string;
  mensaje: string;
}

@Component({
  imports: [Dialogo, Boton],
  templateUrl: './aviso.html',
})
export class Aviso {
  protected readonly datos = inject<DatosAviso>(MAT_DIALOG_DATA);
  protected readonly ref = inject<MatDialogRef<Aviso>>(MatDialogRef);
}
