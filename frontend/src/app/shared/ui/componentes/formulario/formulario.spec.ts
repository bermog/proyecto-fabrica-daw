import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { CampoFormulario, Formulario, OpcionCampo } from './formulario';

describe('Formulario', () => {
  let component: Formulario;
  let fixture: ComponentFixture<Formulario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Formulario],
      providers: [{ provide: MatDialogRef, useValue: { close: () => undefined } }],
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
    expect(html.querySelector('.c-form__error')).toBeNull();

    html.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    expect(html.querySelector('.c-form__error')?.textContent).toContain('Escribe el nombre');
    expect(html.querySelector('.c-input--estado-error')).not.toBeNull();
    expect(emitido).toBe(false);
  });
});

describe('Formulario (edición, lista e id)', () => {
  const crear = async (modo: 'alta' | 'edicion', campos: CampoFormulario[]) => {
    const fixture = TestBed.createComponent(Formulario);
    fixture.componentRef.setInput('modo', modo);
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

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Formulario],
      providers: [{ provide: MatDialogRef, useValue: { close: () => undefined } }],
    });
  });

  it('en edición, Guardar está apagado sin cambios y se enciende al cambiar', async () => {
    const fixture = await crear('edicion', [texto()]);
    expect(fixture.componentInstance.hayCambios()).toBe(false);
    expect(guardar(fixture).disabled).toBe(true);

    await escribir(fixture, 'Luis');
    expect(fixture.componentInstance.hayCambios()).toBe(true);
    expect(guardar(fixture).disabled).toBe(false);
  });

  it('se apaga al volver al valor original y al marcar como guardado', async () => {
    const fixture = await crear('edicion', [texto()]);
    await escribir(fixture, 'Luis');
    await escribir(fixture, 'Ana');
    expect(fixture.componentInstance.hayCambios()).toBe(false);

    await escribir(fixture, 'Luis');
    fixture.componentInstance.marcarGuardado();
    await fixture.whenStable();
    expect(fixture.componentInstance.hayCambios()).toBe(false);
    expect(guardar(fixture).disabled).toBe(true);

    await escribir(fixture, 'Ana');
    expect(fixture.componentInstance.hayCambios()).toBe(true);
  });

  it('con cambios y errores, Guardar enseña los errores y no emite', async () => {
    const fixture = await crear('edicion', [texto()]);
    let emitido = false;
    fixture.componentInstance.guardar.subscribe(() => (emitido = true));
    await escribir(fixture, '');
    expect(guardar(fixture).disabled).toBe(false);

    guardar(fixture).click();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.c-form__error')).not.toBeNull();
    expect(emitido).toBe(false);
  });

  it('el campo lista muestra las opciones que llegan después', async () => {
    const opciones = signal<OpcionCampo[]>([]);
    const fixture = await crear('alta', [
      { nombre: 'comunidad', etiqueta: 'Comunidad', opciones, validaciones: [], errores: {} },
    ]);
    const html: HTMLElement = fixture.nativeElement;
    expect(html.querySelectorAll('select option').length).toBe(1);

    opciones.set([{ valor: '1', texto: 'Aragón' }]);
    await fixture.whenStable();
    const textos = Array.from(html.querySelectorAll('select option')).map((o) => o.textContent);
    expect(textos).toContain('Aragón');

    const select = html.querySelector('select')!;
    select.value = '1';
    select.dispatchEvent(new Event('change'));
    let valores: Record<string, string> = {};
    fixture.componentInstance.guardar.subscribe((v) => (valores = v));
    guardar(fixture).click();
    expect(valores).toEqual({ comunidad: '1' });
  });

  describe('rejilla', () => {
    const campos: CampoFormulario[] = [
      { ...texto(), columnas: 2 },
      { nombre: 'comunidad', etiqueta: 'Comunidad', opciones: () => [], validaciones: [], errores: {} },
      { ...texto(''), nombre: 'titulo', enTitulo: true },
    ];
    // El campo de texto, la lista sin columnas y el error del campo enTitulo, en ese orden
    const celdas = async (modo: 'alta' | 'edicion') => {
      const fixture = await crear(modo, campos);
      const html: HTMLElement = fixture.nativeElement;
      // El error del campo enTitulo solo se dibuja al intentar guardar
      html.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
      return {
        rejilla: html.querySelector('.l-columns')!,
        areas: Array.from(html.querySelectorAll('.l-columns__area')),
      };
    };

    it('en el alta tiene 3 columnas', async () => {
      const { rejilla, areas } = await celdas('alta');
      expect(rejilla.classList).toContain('l-columns--3');
      expect(rejilla.classList).toContain('l-columns--gap-4');
      expect(areas[0].classList).toContain('l-columns__area--span2');
      expect(areas[1].classList).toContain('l-columns__area--span3');
      expect(areas[2].classList).toContain('l-columns__area--span3');
    });

    it('en la edición tiene 5 columnas desde tablet', async () => {
      const { rejilla, areas } = await celdas('edicion');
      expect(rejilla.classList).toContain('l-columns--5@tablet');
      expect(rejilla.classList).not.toContain('l-columns--3');
      expect(rejilla.classList).toContain('l-columns--gap-3');
      expect(rejilla.classList).not.toContain('l-columns--gap-4');
      expect(areas[0].classList).toContain('l-columns__area--span2@tablet');
      expect(areas[1].classList).toContain('l-columns__area--span5@tablet');
      expect(areas[2].classList).toContain('l-columns__area--span5@tablet');
    });

    it('un campo alFinal va detrás de los datos, y las filas enteras detrás de él', async () => {
      const fixture = await crear('edicion', [
        { ...texto(), alFinal: true },
        { nombre: 'comunidad', etiqueta: 'Comunidad', opciones: () => [], validaciones: [], errores: {} },
      ]);
      const areas = (fixture.nativeElement as HTMLElement).querySelectorAll('.l-columns__area');
      expect(areas[0].classList).toContain('l-columns__area--order-1');
      expect(areas[1].classList).toContain('l-columns__area--order-2');
    });
  });

  it('dos formularios no repiten id en campos, etiquetas ni errores', async () => {
    const a = await crear('alta', [texto()]);
    const b = await crear('alta', [texto()]);
    const idA = (a.nativeElement as HTMLElement).querySelector('input')!.id;
    const idB = (b.nativeElement as HTMLElement).querySelector('input')!.id;
    expect(idA).not.toBe(idB);
    expect((a.nativeElement as HTMLElement).querySelector('label')!.htmlFor).toBe(idA);
    expect((b.nativeElement as HTMLElement).querySelector('label')!.htmlFor).toBe(idB);
  });
});
