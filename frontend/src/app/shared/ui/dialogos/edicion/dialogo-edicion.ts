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
  // Una función, para que un valor que llega de una petición se actualice en pantalla.
  valor: () => string | number | undefined;
  // Cuántas de las 5 columnas ocupa (1 por defecto), para que un texto largo se vea entero.
  columnas?: 1 | 2 | 3 | 4 | 5;
}

// Qué se edita, para escribir los textos del diálogo: el título, «Borrar …», la confirmación del borrado
// y los mensajes del panel.
export interface EntidadEdicion {
  // En singular y en minúsculas: «comunidad autónoma».
  nombre: string;
  // Para el artículo («la comunidad», «el municipio») y el participio («actualizada», «actualizado»).
  femenina: boolean;
}

// Lo mínimo que tiene que tener un registro para que el diálogo lo guarde y lo nombre.
export interface RegistroEdicion {
  id?: number;
  codigo?: string;
  nombre: string;
}

// El texto que identifica a un registro en los mensajes del panel: «20 - Nueva», o solo el nombre
// si todavía no trae código.
export function descripcionDeRegistro(registro: { codigo?: string; nombre: string }): string {
  return registro.codigo ? `${registro.codigo} - ${registro.nombre}` : registro.nombre;
}

// Base común de los diálogos de edición (comunidad, provincia, municipio), tanto para editar como para
// crear: «Nuevo» y «Editar» son la misma pantalla, con los mismos campos en los mismos sitios. Sin `id`
// el registro es nuevo: los campos salen vacíos, «Guardar» llama a `crear` y «Borrar» está apagado. Con `id`
// llama a `editar`. Al guardar, el `id` que devuelve la API pasa a `[(id)]`, y el diálogo es el de un registro
// que existe. Se usa dentro de la plantilla del diálogo de cada entidad. Lo que se escribe dentro de la
// etiqueta (la tabla de lo que contiene, con su título y su botón de alta) sale debajo de los botones.
// Los mensajes del panel, también los de error de guardar y de borrar, los escribe este diálogo.
@Component({
  selector: 'hg-dialogo-edicion',
  imports: [Dialogo, Formulario, Boton, Dato],
  templateUrl: './dialogo-edicion.html',
  // Sin caja propia, para que hg-dialogo pueda llenar el alto de la ventana
  host: { class: 'l-contents' },
})
export class DialogoEdicion<T extends RegistroEdicion = RegistroEdicion> {
  private readonly confirmacionService = inject(ConfirmacionService);
  private readonly ref = inject<MatDialogRef<unknown, boolean>>(MatDialogRef);
  private readonly formulario = viewChild.required(Formulario);
  // Evita abrir una segunda pregunta si se pulsa Escape o se hace clic fuera otra vez
  private preguntando = false;

  readonly entidad = input.required<EntidadEdicion>();
  // El id del registro, o undefined si es nuevo. Quien usa el diálogo lo necesita para pedir lo que contiene.
  readonly id = model<number | undefined>(undefined);
  readonly campos = input.required<CampoFormulario[]>();
  readonly datos = input<DatoEdicion[]>([]);
  // Las peticiones de guardar con los valores de los campos. Devuelven el objeto ya guardado.
  readonly crear = input.required<(valores: ValoresFormulario) => Observable<T>>();
  readonly editar = input.required<(id: number, valores: ValoresFormulario) => Observable<T>>();
  // La petición de borrar.
  readonly borrar = input.required<(id: number) => Observable<unknown>>();

  // Lo que devuelve la API al guardar.
  readonly guardado = output<T>();

  protected readonly mensajes = signal<MensajeVista[]>([]);
  // El nombre guardado más reciente, para el mensaje de confirmación del borrado.
  private readonly nombreGuardado = signal<string | undefined>(undefined);
  private readonly nombre = computed(
    () => this.nombreGuardado() ?? this.campos().find((campo) => campo.nombre === 'nombre')?.valor ?? '',
  );

  // El título dice qué es el registro, no cómo se llama: su nombre es un campo del formulario.
  protected readonly titulo = computed(() => {
    const nombre = this.entidad().nombre;
    return nombre.charAt(0).toUpperCase() + nombre.slice(1);
  });
  protected readonly textoBorrar = computed(() => `Borrar ${this.entidad().nombre}`);
  // Al crear, el botón secundario es «Cancelar» y sale por el mismo camino que la ×. Al guardar en el alta
  // el `id` pasa a estar definido y el registro ya existe: no hay nada que cancelar, así que vuelve el
  // «Deshacer cambios» por defecto del formulario (undefined).
  protected readonly textoSecundario = computed(() => (this.id() === undefined ? 'Cancelar' : undefined));

  constructor() {
    // Material no cierra solo: la × (en la plantilla), el clic fuera y Escape pasan por intentarCerrar.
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

  // El valor de ahora de un campo, para un dato que depende de lo que se está eligiendo.
  valor(nombre: string): unknown {
    return this.formulario().valor(nombre);
  }

  protected guardarRegistro(valores: ValoresFormulario): void {
    const id = this.id();
    const peticion = id === undefined ? this.crear()(valores) : this.editar()(id, valores);
    peticion.subscribe({
      next: (guardado) => {
        // Los campos pasan a mostrar lo guardado y «Guardar» se apaga.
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

  // Al crear, confirma con el registro guardado; al editar, avisa de que se ha actualizado.
  private mensajeDeGuardado(guardado: T, creando: boolean): string {
    const { nombre, femenina } = this.entidad();
    if (creando) {
      return `Se ha guardado ${this.articulo()} ${nombre} «${descripcionDeRegistro(guardado)}».`;
    }
    const articulo = femenina ? 'La' : 'El';
    return `${articulo} ${nombre} ha sido ${femenina ? 'actualizada' : 'actualizado'}.`;
  }

  // El error de la API sale en el panel de mensajes del formulario.
  private mostrarError(error: HttpErrorResponse): void {
    this.mensajes.set(mensajesDeError(error));
  }
}
