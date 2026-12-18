import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ComunidadApi } from '../../../../api/territorios/comunidad/comunidad-api';
import { FormularioDialogoService } from '../../../../shared/ui/dialogos/formulario/formulario-dialogo-service';
import { campoCodigo, campoNombre } from '../campos-formulario-territorio';

@Service()
export class ComunidadFormularioService {
  private readonly comunidadApi = inject(ComunidadApi);
  private readonly formularioDialogoService = inject(FormularioDialogoService);

  // Crea una comunidad nueva. Devuelve true si se ha guardado.
  abrir(): Observable<boolean | undefined> {
    return this.formularioDialogoService.abrir({
      titulo: 'Añadir comunidad',
      campos: [campoCodigo({ digitos: 2, opcional: true }), campoNombre()],
      // Sin código no se manda: undefined no viaja en el JSON y lo genera la API.
      guardar: ({ codigo, nombre }) => this.comunidadApi.create({ codigo: codigo || undefined, nombre }),
    });
  }
}
