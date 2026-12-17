import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProvinciaFormularioService } from './provincia-formulario-service';

describe('ProvinciaFormularioService', () => {
  // El diálogo se abre fuera del componente de test, en el documento.
  const actualizar = () => new Promise((resolver) => setTimeout(resolver));

  beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }));

  afterEach(() => TestBed.resetTestingModule());

  it('el alta manda el nombre y la comunidad en la que se crea', async () => {
    TestBed.inject(ProvinciaFormularioService).abrir(8).subscribe();
    await actualizar();

    // Solo se escribe el nombre, que es el segundo campo
    const nombre = document.querySelectorAll<HTMLInputElement>('.cdk-overlay-container input')[1];
    nombre.value = 'Nuevo';
    nombre.dispatchEvent(new Event('input'));
    Array.from(document.querySelectorAll<HTMLButtonElement>('.cdk-overlay-container button'))
      .find((boton) => boton.textContent?.trim() === 'Guardar')!
      .click();
    await actualizar();

    const post = TestBed.inject(HttpTestingController).expectOne('/api/provincias');
    expect(JSON.parse(post.request.serializeBody() as string)).toEqual({ nombre: 'Nuevo', comunidadId: 8 });
  });
});
