import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { of } from 'rxjs';
import { ConfirmacionService } from '../../dialogos/confirmacion/confirmacion-service';
import { CampoFormulario, Formulario, OpcionCampo, ValoresFormulario } from './formulario';

describe('Formulario', () => {
  let component: Formulario;
  let fixture: ComponentFixture<Formulario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Formulario],
      providers: [{ provide: ConfirmacionService, useValue: { confirmarDeshacerCambios: () => of(true) } }],
    }).compileComponents();

    fixture = TestBed.createComponent<Formulario>(Formulario);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('campos', [
      {
        nombre: 'nombre',
        etiqueta: 'Nombre',
        validaciones: [Validators.required],
        errores: { required: 'Escribe el nombre' },
      },
    ]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('enseña el error solo al intentar guardar un campo vacío, y no emite', async () => {
    const html: HTMLElement = fixture.nativeElement;
    let emitido = false;
    component.guardar.subscribe(() => (emitido = true));
    expect(html.querySelector('.c-mensajes')).toBeNull();

    // Guardar está apagado mientras no hay cambios: se intenta guardar con el envío del formulario
    html.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    // El error se dice una sola vez, en el panel; el campo solo lleva el borde rojo
    expect(html.querySelector('.c-mensajes')?.textContent).toContain('Escribe el nombre');
    expect(html.querySelector('.c-form__error')).toBeNull();
    expect(html.querySelectorAll('.c-mensajes li').length).toBe(1);
    expect(html.querySelector('.c-input--estado-error')).not.toBeNull();
    expect(emitido).toBe(false);
  });
});

describe('Formulario (cambios, lista, mensajes e id)', () => {
  const crear = async (campos: CampoFormulario[]) => {
    const fixture = TestBed.createComponent(Formulario);
    fixture.componentRef.setInput('campos', campos);
    await fixture.whenStable();
    return fixture;
  };
  const texto = (valor = 'Ana'): CampoFormulario => ({
    nombre: 'nombre',
    etiqueta: 'Nombre',
    valor,
    validaciones: [Validators.required],
    errores: { required: 'Escribe el nombre' },
  });
  const escribir = async (fixture: ComponentFixture<Formulario>, valor: string) => {
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const guardar = (fixture: ComponentFixture<Formulario>) =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type=submit]')!;

  const confirmarDeshacerCambios = vi.fn(() => of<boolean | undefined>(true));

  beforeEach(() => {
    confirmarDeshacerCambios.mockClear();
    confirmarDeshacerCambios.mockReturnValue(of(true));
    TestBed.configureTestingModule({
      imports: [Formulario],
      providers: [{ provide: ConfirmacionService, useValue: { confirmarDeshacerCambios } }],
    });
  });

  it('Guardar está apagado sin cambios y se enciende al cambiar', async () => {
    const fixture = await crear([texto()]);
    expect(fixture.componentInstance.hayCambios()).toBe(false);
    expect(guardar(fixture).disabled).toBe(true);

    await escribir(fixture, 'Luis');
    expect(fixture.componentInstance.hayCambios()).toBe(true);
    expect(guardar(fixture).disabled).toBe(false);
  });

  it('se apaga al volver al valor original y al marcar como guardado', async () => {
    const fixture = await crear([texto()]);
    await escribir(fixture, 'Luis');
    await escribir(fixture, 'Ana');
    expect(fixture.componentInstance.hayCambios()).toBe(false);

    await escribir(fixture, 'Luis');
    fixture.componentInstance.confirmarGuardado();
    await fixture.whenStable();
    expect(fixture.componentInstance.hayCambios()).toBe(false);
    expect(guardar(fixture).disabled).toBe(true);

    await escribir(fixture, 'Ana');
    expect(fixture.componentInstance.hayCambios()).toBe(true);
  });

  it('con cambios y errores, Guardar enseña los errores y no emite', async () => {
    const fixture = await crear([texto()]);
    let emitido = false;
    fixture.componentInstance.guardar.subscribe(() => (emitido = true));
    await escribir(fixture, '');
    expect(guardar(fixture).disabled).toBe(false);

    guardar(fixture).click();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.c-mensajes')).not.toBeNull();
    expect(emitido).toBe(false);
  });

  it('el campo lista muestra las opciones que llegan después', async () => {
    const opciones = signal<OpcionCampo[]>([]);
    const fixture = await crear([
      { nombre: 'comunidad', etiqueta: 'Comunidad', opciones, validaciones: [], errores: {} },
    ]);
    const html: HTMLElement = fixture.nativeElement;
    expect(html.querySelectorAll('select option').length).toBe(1);

    const aragon = { id: 2, nombre: 'Aragón' };
    opciones.set([{ valor: aragon, texto: 'Aragón' }]);
    await fixture.whenStable();
    const textos = Array.from(html.querySelectorAll('select option')).map((o) => o.textContent);
    expect(textos).toContain('Aragón');

    // La segunda opción: la primera es «Elige una opción»
    const select = html.querySelector('select')!;
    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    let valores: ValoresFormulario = {};
    fixture.componentInstance.guardar.subscribe((v) => (valores = v));
    guardar(fixture).click();
    expect(valores).toEqual({ comunidad: aragon });
  });

  it('la lista marca la opción con el mismo id que su valor, aunque sea otra copia', async () => {
    const aragon = { id: 2, nombre: 'Aragón' };
    const navarra = { id: 15, nombre: 'Navarra' };
    const fixture = await crear([
      {
        nombre: 'comunidad',
        etiqueta: 'Comunidad',
        valor: { ...aragon },
        opciones: () => [
          { valor: aragon, texto: 'Aragón' },
          { valor: navarra, texto: 'Navarra' },
        ],
        validaciones: [],
        errores: {},
      },
    ]);
    const select = (fixture.nativeElement as HTMLElement).querySelector('select')!;
    expect(select.selectedOptions[0].textContent).toBe('Aragón');

    select.selectedIndex = 2;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(fixture.componentInstance.hayCambios()).toBe(true);

    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(fixture.componentInstance.hayCambios()).toBe(false);
  });

  describe('rejilla', () => {
    const campos: CampoFormulario[] = [
      { ...texto(), columnas: 2 },
      { nombre: 'comunidad', etiqueta: 'Comunidad', opciones: () => [], validaciones: [], errores: {} },
    ];

    it('tiene 5 columnas desde tablet, con la primera ancha, y las áreas ocupan las que piden', async () => {
      const fixture = await crear(campos);
      const html: HTMLElement = fixture.nativeElement;
      const rejilla = html.querySelector('.l-columns')!;
      const areas = Array.from(html.querySelectorAll('.l-columns__area'));
      expect(rejilla.classList).toContain('l-columns--5-primera-ancha@tablet');
      expect(rejilla.classList).toContain('l-columns--gap-3');
      expect(areas[0].classList).toContain('l-columns__area--span2@tablet');
      expect(areas[1].classList).toContain('l-columns__area--span5@tablet');
    });

    it('un campo alFinal va detrás de los datos, y las filas enteras detrás de él', async () => {
      const fixture = await crear([
        { ...texto(), alFinal: true },
        { nombre: 'comunidad', etiqueta: 'Comunidad', opciones: () => [], validaciones: [], errores: {} },
      ]);
      const areas = (fixture.nativeElement as HTMLElement).querySelectorAll('.l-columns__area');
      expect(areas[0].classList).toContain('l-columns__area--order-1');
      expect(areas[1].classList).toContain('l-columns__area--order-2');
    });
  });

  describe('mensajes y deshacer cambios', () => {
    const botonDeshacerCambios = (fixture: ComponentFixture<Formulario>) =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button')).find(
        (b) => b.textContent?.trim() === 'Deshacer cambios',
      )!;

    it('con errores en los campos, el panel los lista, y al corregirlos y guardar se vacía', async () => {
      const fixture = await crear([texto()]);
      const html: HTMLElement = fixture.nativeElement;
      expect(html.querySelector('.c-mensajes')).toBeNull();

      await escribir(fixture, '');
      guardar(fixture).click();
      await fixture.whenStable();
      expect(html.querySelector('.c-mensajes')?.textContent).toContain('Escribe el nombre');
      expect(fixture.componentInstance.mensajes()[0]).toEqual({ campo: 'nombre', mensaje: 'Escribe el nombre', tipo: 'error' });

      await escribir(fixture, 'Luis');
      guardar(fixture).click();
      await fixture.whenStable();
      expect(fixture.componentInstance.mensajes()).toEqual([]);
      expect(html.querySelector('.c-mensajes')).toBeNull();
    });

    it('«Deshacer cambios» está apagado sin cambios', async () => {
      const fixture = await crear([texto()]);
      expect(botonDeshacerCambios(fixture).disabled).toBe(true);
    });

    it('«Deshacer cambios» pregunta antes y, si se cancela, no toca nada', async () => {
      const fixture = await crear([texto()]);
      await escribir(fixture, 'Luis');
      confirmarDeshacerCambios.mockReturnValue(of(false));
      botonDeshacerCambios(fixture).click();
      await fixture.whenStable();
      expect(confirmarDeshacerCambios).toHaveBeenCalledTimes(1);
      expect((fixture.nativeElement as HTMLElement).querySelector('input')!.value).toBe('Luis');
      expect(fixture.componentInstance.hayCambios()).toBe(true);
    });

    it('«Deshacer cambios» vuelve a lo guardado y limpia errores y mensajes', async () => {
      const fixture = await crear([texto()]);
      const html: HTMLElement = fixture.nativeElement;
      await escribir(fixture, '');
      guardar(fixture).click();
      await fixture.whenStable();
      expect(html.querySelector('.c-mensajes')).not.toBeNull();

      botonDeshacerCambios(fixture).click();
      await fixture.whenStable();
      expect(confirmarDeshacerCambios).toHaveBeenCalledTimes(1);
      expect(html.querySelector('input')!.value).toBe('Ana');
      expect(html.querySelector('.c-mensajes')).toBeNull();
      expect(html.querySelector('.c-input--estado-error')).toBeNull();
      expect(fixture.componentInstance.mensajes()).toEqual([]);
      expect(fixture.componentInstance.hayCambios()).toBe(false);
    });

    it('en un formulario nuevo, «Deshacer cambios» deja los campos vacíos', async () => {
      const fixture = await crear([texto('')]);
      await escribir(fixture, 'Luis');
      botonDeshacerCambios(fixture).click();
      await fixture.whenStable();
      expect((fixture.nativeElement as HTMLElement).querySelector('input')!.value).toBe('');
    });

    it('después de marcar un guardado, deshacer cambios vuelve a ese valor', async () => {
      const fixture = await crear([texto()]);
      await escribir(fixture, 'Luis');
      fixture.componentInstance.confirmarGuardado();
      await escribir(fixture, 'Eva');
      botonDeshacerCambios(fixture).click();
      await fixture.whenStable();
      expect((fixture.nativeElement as HTMLElement).querySelector('input')!.value).toBe('Luis');
    });

    describe('con textoSecundario', () => {
      const crearConTexto = async () => {
        const fixture = await crear([texto()]);
        fixture.componentRef.setInput('textoSecundario', 'Cancelar');
        await fixture.whenStable();
        return fixture;
      };
      const botones = (fixture: ComponentFixture<Formulario>) =>
        Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'));
      const botonCancelar = (fixture: ComponentFixture<Formulario>) =>
        botones(fixture).find((b) => b.textContent?.trim() === 'Cancelar')!;

      it('el botón se llama «Cancelar» y no hay «Deshacer cambios»', async () => {
        const fixture = await crearConTexto();
        expect(botonCancelar(fixture)).toBeTruthy();
        expect(botonCancelar(fixture).type).toBe('button');
        expect(botones(fixture).some((b) => b.textContent?.trim() === 'Deshacer cambios')).toBe(false);
      });

      it('está encendido con cambios y sin ellos', async () => {
        const fixture = await crearConTexto();
        expect(botonCancelar(fixture).disabled).toBe(false);
        await escribir(fixture, 'Luis');
        expect(botonCancelar(fixture).disabled).toBe(false);
      });

      it('al pulsarlo emite cancelar una vez, no pregunta y no toca los campos', async () => {
        const fixture = await crearConTexto();
        await escribir(fixture, 'Luis');
        let emisiones = 0;
        fixture.componentInstance.cancelar.subscribe(() => emisiones++);
        botonCancelar(fixture).click();
        await fixture.whenStable();
        expect(emisiones).toBe(1);
        expect(confirmarDeshacerCambios).not.toHaveBeenCalled();
        expect((fixture.nativeElement as HTMLElement).querySelector('input')!.value).toBe('Luis');
      });
    });
  });

  it('dos formularios no repiten id en campos, etiquetas ni errores', async () => {
    const a = await crear([texto()]);
    const b = await crear([texto()]);
    const idA = (a.nativeElement as HTMLElement).querySelector('input')!.id;
    const idB = (b.nativeElement as HTMLElement).querySelector('input')!.id;
    expect(idA).not.toBe(idB);
    expect((a.nativeElement as HTMLElement).querySelector('label')!.htmlFor).toBe(idA);
    expect((b.nativeElement as HTMLElement).querySelector('label')!.htmlFor).toBe(idB);
  });
});
