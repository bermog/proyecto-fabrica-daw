import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ProvinciaApi } from '../../../../api/territorios/provincia/provincia-api';
import { FormularioDialogoService } from '../../../../shared/ui/dialogos/formulario/formulario-dialogo-service';
import { campoCodigo, campoNombre } from '../campos-formulario-territorio';

@Service()
export class ProvinciaFormularioService {
  private readonly provinciaApi = inject(ProvinciaApi);
  private readonly formularioDialogoService = inject(FormularioDialogoService);

  // Crea una provincia nueva en esa comunidad. Devuelve true si se ha guardado.
  abrir(comunidadId: number): Observable<boolean | undefined> {
    return this.formularioDialogoService.abrir({
      titulo: 'Añadir provincia',
      campos: [campoCodigo({ digitos: 2, opcional: true }), campoNombre()],
      // Sin código no se manda: undefined no viaja en el JSON y lo genera la API.
      guardar: ({ codigo, nombre }) => this.provinciaApi.create({ codigo: codigo || undefined, nombre, comunidadId }),
    });
  }
}
