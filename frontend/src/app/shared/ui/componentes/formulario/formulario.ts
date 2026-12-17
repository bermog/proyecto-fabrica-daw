import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormRecord, ReactiveFormsModule, ValidatorFn } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Boton } from '../boton/boton';

export interface OpcionCampo {
  valor: string;
  texto: string;
}

export interface CampoFormulario {
  nombre: string;
  etiqueta: string;
  valor?: string;
  // El campo no se dibuja en el formulario (solo su error): se escribe en otro sitio, como el título
  // del diálogo, y se le da el valor con poner().
  enTitulo?: boolean;
  // Cuántas columnas ocupa el campo (1 por defecto; una lista sin indicarlo ocupa todas y va al final).
  // La rejilla tiene 3 columnas en el alta y 5 en la edición.
  columnas?: 1 | 2 | 3 | 4 | 5;
  // El campo se pinta detrás de los datos de la edición (hgFormularioDatos)
  alFinal?: boolean;
  // Con opciones el campo es una lista (select). Es una función para poder leer una señal
  // y que las opciones lleguen después de crear el formulario.
  opciones?: () => OpcionCampo[];
  validaciones: ValidatorFn[];
  // El mensaje de cada validación: required, pattern, maxlength...
  errores: Record<string, string>;
}

// Formulario de campos de texto y listas para poner dentro de un diálogo.
// Dos modos: 'alta' (Cancelar y Guardar) y 'edicion' (solo Guardar, apagado mientras no haya
// cambios). Se pueden proyectar dos huecos:
//   <div hgFormularioDatos>...</div>  en la rejilla de los campos, a continuación de ellos
//   <button hgBoton hgFormularioAccionIzquierda>...</button>  en la fila de botones, a la izquierda del todo
@Component({
  selector: 'hg-formulario',
  imports: [ReactiveFormsModule, Boton],
  templateUrl: './formulario.html',
})
export class Formulario implements OnInit {
  // Cuenta los formularios creados para que sus id no se repitan cuando hay un diálogo encima de otro.
  private static contador = 0;

  readonly campos = input.required<CampoFormulario[]>();
  readonly modo = input<'alta' | 'edicion'>('alta');

  // Los valores de todos los campos, solo cuando no hay errores.
  readonly guardar = output<Record<string, string>>();

  protected readonly formulario = new FormRecord<FormControl<string>>({});
  protected readonly ref = inject(MatDialogRef);
  protected readonly prefijo = `formulario-${++Formulario.contador}`;
  // Los errores solo se enseñan cuando se ha tocado el campo o se ha intentado guardar.
  protected readonly intentado = signal(false);

  // Los valores de ahora y los últimos guardados: hay cambios si algún campo es distinto.
  private readonly valores = toSignal(this.formulario.valueChanges, {
    initialValue: {} as Record<string, string>,
  });
  private readonly guardados = signal<Record<string, string>>({});
  readonly hayCambios = computed(() => {
    const valores = this.valores();
    const guardados = this.guardados();
    return Object.keys(valores).some((nombre) => valores[nombre] !== guardados[nombre]);
  });

  ngOnInit(): void {
    for (const campo of this.campos()) {
      const control = new FormControl(campo.valor ?? '', {
        nonNullable: true,
        validators: campo.validaciones,
      });
      this.formulario.addControl(campo.nombre, control);
    }
    this.guardados.set(this.formulario.getRawValue());
  }

  // Quien recibe el resultado de guardar lo llama: sin argumentos, los valores de ahora pasan a
  // ser los guardados; con valores (p. ej. los que devuelve la API) se ponen en los campos.
  // Los valores de la API que no sean texto (un id) se pasan a texto, que es lo que guardan los campos.
  marcarGuardado(valores?: Record<string, unknown>): void {
    if (valores) {
      for (const [nombre, control] of Object.entries(this.formulario.controls)) {
        if (nombre in valores) {
          control.setValue(String(valores[nombre]));
        }
      }
    }
    this.guardados.set(this.formulario.getRawValue());
  }

  // Lee desde fuera el valor de ahora de un campo, se haya guardado o no. Es reactivo, como hayCambios.
  valor(nombre: string): string | undefined {
    return this.valores()[nombre];
  }

  // Escribe un valor en un campo desde fuera del formulario.
  poner(nombre: string, valor: string): void {
    this.formulario.controls[nombre]?.setValue(valor);
  }

  protected id(nombre: string): string {
    return `${this.prefijo}-${nombre}`;
  }

  // El id del mensaje de error del campo, o undefined si no tiene error.
  protected idError(campo: CampoFormulario): string | undefined {
    if (!this.mensaje(campo)) {
      return undefined;
    }
    return this.id('error-' + campo.nombre);
  }

  // Van en una fila entera y al final: una lista que no diga cuántas columnas quiere y el error de un campo enTitulo.
  protected ocupaFila(campo: CampoFormulario): boolean {
    return !!campo.enTitulo || (!!campo.opciones && !campo.columnas);
  }

  // Las clases de la rejilla: 3 columnas en el alta y 5, con menos hueco, en la edición, que en una
  // pantalla estrecha es 1.
  protected rejilla(): string {
    return this.modo() === 'edicion' ? 'l-columns--5@tablet l-columns--gap-3' : 'l-columns--3 l-columns--gap-4';
  }

  // La clase del catálogo que dice cuántas columnas ocupa el campo, o '' si no indica.
  protected columnasDe(campo: CampoFormulario): string {
    const todas = this.modo() === 'edicion' ? 5 : 3;
    const columnas = this.ocupaFila(campo) ? todas : campo.columnas;
    if (!columnas) {
      return '';
    }
    const clase = 'l-columns__area--span' + columnas;
    // En la edición solo desde tablet, igual que su rejilla
    return this.modo() === 'edicion' ? clase + '@tablet' : clase;
  }

  protected mensaje(campo: CampoFormulario): string {
    const control = this.formulario.controls[campo.nombre];
    if (!control.errors) {
      return '';
    }
    const seHaTocado = control.touched || this.intentado();
    if (!seHaTocado) {
      return '';
    }
    const primerError = Object.keys(control.errors)[0];
    return campo.errores[primerError];
  }

  protected enviar(): void {
    this.intentado.set(true);
    if (this.formulario.valid) {
      this.guardar.emit(this.formulario.getRawValue());
    }
  }
}
