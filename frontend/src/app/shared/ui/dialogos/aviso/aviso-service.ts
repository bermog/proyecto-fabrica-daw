import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Aviso, DatosAviso } from './aviso';

@Service()
export class AvisoService {
  private readonly dialog = inject(MatDialog);

  mostrar(datos: DatosAviso): void {
    this.dialog.open(Aviso, { data: datos, backdropClass: ['c-cortina', 'c-cortina--destacada'] });
  }
}
