import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AvisoService } from '../../../../shared/ui/dialogos/aviso/aviso-service';
import { MunicipioFormularioService } from './municipio-formulario-service';

describe('MunicipioFormularioService', () => {
  let http: HttpTestingController;
  let aviso: { mostrar: ReturnType<typeof vi.fn> };
  let resultados: (boolean | undefined)[];

  // El diálogo se abre fuera del componente de test, en el documento.
  const actualizar = () => new Promise((resolver) => setTimeout(resolver));
  const escribir = (indice: number, valor: string) => {
    const input = document.querySelectorAll<HTMLInputElement>('.cdk-overlay-container input')[indice];
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  };
  const guardar = async () => {
    Array.from(document.querySelectorAll<HTMLButtonElement>('.cdk-overlay-container button'))
      .find((boton) => boton.textContent?.trim() === 'Guardar')!
      .click();
    await actualizar();
  };

  beforeEach(async () => {
    aviso = { mostrar: vi.fn() };
    resultados = [];
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: AvisoService, useValue: aviso }],
    });
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(MunicipioFormularioService).abrir(2).subscribe((guardado) => resultados.push(guardado));
    await actualizar();
  });

  afterEach(() => TestBed.resetTestingModule());

  it('sin código, el alta no lo manda, para que lo genere la API', async () => {
    escribir(1, 'Nuevo');
    await guardar();

    const post = http.expectOne('/api/municipios');
    expect(JSON.parse(post.request.serializeBody() as string)).toEqual({ nombre: 'Nuevo', provinciaId: 2 });
  });

  it('con código, lo manda', async () => {
    escribir(0, '02999');
    escribir(1, 'Nuevo');
    await guardar();

    expect(http.expectOne('/api/municipios').request.body).toEqual({ codigo: '02999', nombre: 'Nuevo', provinciaId: 2 });
  });

  it('un código con otro formato no se manda', async () => {
    escribir(0, '12');
    escribir(1, 'Nuevo');
    await guardar();

    http.expectNone('/api/municipios');
    expect(document.body.textContent).toContain('El código tiene que tener 5 dígitos');
  });

  it('si no queda un código libre, enseña el motivo del 409 y el formulario sigue abierto', async () => {
    escribir(1, 'Nuevo');
    await guardar();

    const detail = 'No hay un código después de 02999: indica un código libre';
    http.expectOne('/api/municipios').flush({ title: 'Operación no permitida', status: 409, detail }, { status: 409, statusText: 'Conflict' });

    expect(aviso.mostrar).toHaveBeenCalledWith({ titulo: 'Error', mensaje: detail });
    expect(resultados).toEqual([]);
  });
});
