import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Dialogo } from '../../componentes/dialogo/dialogo';
import { Observable } from 'rxjs';
import { mensajeDeError } from '../mensaje-de-error';
import { CampoFormulario, Formulario } from '../../componentes/formulario/formulario';
import { AvisoService } from '../aviso/aviso-service';

export interface DatosFormularioDialogo {
  titulo: string;
  campos: CampoFormulario[];
  // Hace la petición de guardar con los valores de los campos.
  guardar: (valores: Record<string, string>) => Observable<unknown>;
}

@Component({
  imports: [Dialogo, Formulario],
  templateUrl: './formulario-dialogo.html',
})
export class FormularioDialogo {
  private readonly avisoService = inject(AvisoService);
  protected readonly dialogRef = inject<MatDialogRef<FormularioDialogo, boolean>>(MatDialogRef);

  protected readonly datos = inject<DatosFormularioDialogo>(MAT_DIALOG_DATA);

  protected guardar(valores: Record<string, string>): void {
    this.datos.guardar(valores).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) =>
        this.avisoService.mostrar({ titulo: 'Error', mensaje: mensajeDeError(error) }),
    });
  }
}
