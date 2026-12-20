import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, model, output, signal, viewChild } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Dialogo } from '../../componentes/dialogo/dialogo';
import { Dato } from '../../componentes/dato/dato';
import { CampoFormulario, Formulario, ValoresFormulario } from '../../componentes/formulario/formulario';
import { MensajeVista } from '../../componentes/mensajes/mensajes';
import { ConfirmacionService } from '../confirmacion/confirmacion-service';
import { mensajesDeError } from '../mensaje-de-error';
import { Boton } from '../../componentes/boton/boton';

export interface DatoEdicion {
  etiqueta: string;
  // Función, para que un valor que llega de una petición se actualice en pantalla.
  valor: () => string | number | undefined;
  columnas?: 1 | 2 | 3 | 4 | 5;
}

export interface EntidadEdicion {
  // En singular y en minúsculas, como «comunidad autónoma».
  nombre: string;
  femenina: boolean;
}

export interface RegistroEdicion {
  id?: number;
  codigo?: string;
  nombre: string;
}

export function descripcionDeRegistro(registro: { codigo?: string; nombre: string }): string {
  return registro.codigo ? `${registro.codigo} - ${registro.nombre}` : registro.nombre;
}

// Sin `id` es un registro nuevo; al guardar, el `id` que devuelve la API pasa a `[(id)]`.
@Component({
  selector: 'hg-dialogo-edicion',
  imports: [Dialogo, Formulario, Boton, Dato],
  templateUrl: './dialogo-edicion.html',
  // Sin caja propia, para que hg-dialogo llene el alto de la ventana.
  host: { class: 'l-contents' },
})
export class DialogoEdicion<T extends RegistroEdicion = RegistroEdicion> {
  private readonly confirmacionService = inject(ConfirmacionService);
  private readonly ref = inject<MatDialogRef<unknown, boolean>>(MatDialogRef);
  private readonly formulario = viewChild.required(Formulario);
  // Evita una segunda pregunta si se pulsa Escape o se hace clic fuera otra vez.
  private preguntando = false;

  readonly entidad = input.required<EntidadEdicion>();
  readonly id = model<number | undefined>(undefined);
  readonly campos = input.required<CampoFormulario[]>();
  readonly datos = input<DatoEdicion[]>([]);
  readonly crear = input.required<(valores: ValoresFormulario) => Observable<T>>();
  readonly editar = input.required<(id: number, valores: ValoresFormulario) => Observable<T>>();
  readonly borrar = input.required<(id: number) => Observable<unknown>>();

  readonly guardado = output<T>();

  protected readonly mensajes = signal<MensajeVista[]>([]);
  private readonly nombreGuardado = signal<string | undefined>(undefined);
  private readonly nombre = computed(
    () => this.nombreGuardado() ?? this.campos().find((campo) => campo.nombre === 'nombre')?.valor ?? '',
  );

  protected readonly titulo = computed(() => {
    const nombre = this.entidad().nombre;
    return nombre.charAt(0).toUpperCase() + nombre.slice(1);
  });
  protected readonly textoBorrar = computed(() => `Borrar ${this.entidad().nombre}`);
  // Tras guardar un alta el registro ya existe: vuelve el «Deshacer cambios» por defecto (undefined).
  protected readonly textoSecundario = computed(() => (this.id() === undefined ? 'Cancelar' : undefined));

  constructor() {
    // Material no cierra solo: la ×, el clic fuera y Escape pasan por intentarCerrar.
    this.ref.disableClose = true;
    this.ref.backdropClick().subscribe(() => this.intentarCerrar());
    this.ref.keydownEvents().subscribe((evento) => {
      if (evento.key === 'Escape') {
        this.intentarCerrar();
      }
    });
  }

  protected intentarCerrar(): void {
    if (!this.formulario().hayCambios()) {
      this.ref.close();
      return;
    }
    if (this.preguntando) {
      return;
    }
    this.preguntando = true;
    this.confirmacionService.confirmarDescartarCambios().subscribe((confirmado) => {
      this.preguntando = false;
      if (confirmado) {
        this.ref.close();
      }
    });
  }

  valor(nombre: string): unknown {
    return this.formulario().valor(nombre);
  }

  protected guardarRegistro(valores: ValoresFormulario): void {
    const id = this.id();
    const peticion = id === undefined ? this.crear()(valores) : this.editar()(id, valores);
    peticion.subscribe({
      next: (guardado) => {
        this.formulario().cargarGuardado(guardado);
        this.nombreGuardado.set(guardado.nombre);
        this.id.set(guardado.id);
        this.guardado.emit(guardado);
        this.mensajes.set([{ campo: null, mensaje: this.mensajeDeGuardado(guardado, id === undefined), tipo: 'info' }]);
      },
      // Los campos no se tocan: no se pierde lo escrito.
      error: (error: HttpErrorResponse) => this.mostrarError(error),
    });
  }

  protected borrarRegistro(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    const { nombre } = this.entidad();
    this.confirmacionService
      .confirmar({
        titulo: `Borrar ${nombre}`,
        mensaje: `¿Borrar ${this.articulo()} ${nombre} "${this.nombre()}"?`,
        textoBoton: 'Borrar',
      })
      .subscribe((confirmado) => {
        if (confirmado) this.borrarYCerrar(id);
      });
  }

  private borrarYCerrar(id: number): void {
    this.borrar()(id).subscribe({
      next: () => this.ref.close(true),
      error: (error: HttpErrorResponse) => this.mostrarError(error),
    });
  }

  private articulo(): 'la' | 'el' {
    return this.entidad().femenina ? 'la' : 'el';
  }

  private mensajeDeGuardado(guardado: T, creando: boolean): string {
    const { nombre, femenina } = this.entidad();
    if (creando) {
      return `Se ha guardado ${this.articulo()} ${nombre} «${descripcionDeRegistro(guardado)}».`;
    }
    const articulo = femenina ? 'La' : 'El';
    return `${articulo} ${nombre} ha sido ${femenina ? 'actualizada' : 'actualizado'}.`;
  }

  private mostrarError(error: HttpErrorResponse): void {
    this.mensajes.set(mensajesDeError(error));
  }
}
