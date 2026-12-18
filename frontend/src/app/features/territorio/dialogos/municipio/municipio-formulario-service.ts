import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { MunicipioApi } from '../../../../api/territorios/municipio/municipio-api';
import { FormularioDialogoService } from '../../../../shared/ui/dialogos/formulario/formulario-dialogo-service';
import { campoCodigo, campoNombre } from '../campos-formulario-territorio';

@Service()
export class MunicipioFormularioService {
  private readonly municipioApi = inject(MunicipioApi);
  private readonly formularioDialogoService = inject(FormularioDialogoService);

  // Crea un municipio nuevo en esa provincia. Devuelve true si se ha guardado.
  abrir(provinciaId: number): Observable<boolean | undefined> {
    return this.formularioDialogoService.abrir({
      titulo: 'Añadir municipio',
      campos: [campoCodigo({ digitos: 5, opcional: true }), campoNombre()],
      // Sin código no se manda: undefined no viaja en el JSON y lo genera la API.
      guardar: ({ codigo, nombre }) => this.municipioApi.create({ codigo: codigo || undefined, nombre, provinciaId }),
    });
  }
}
