import { Validators } from '@angular/forms';
import { CampoFormulario, OpcionCampo } from '../../../shared/ui/componentes/formulario/formulario';

// Los campos que comparten los formularios de comunidad, provincia y municipio.

// El código del INE. Es opcional en un alta (sin él lo genera la API) y obligatorio al editar.
export function campoCodigo(opciones: { digitos: number; valor?: string; opcional?: boolean }): CampoFormulario {
  const { digitos, valor, opcional } = opciones;
  // Angular le pone ^ al principio y $ al final al patrón en texto. Un campo vacío lo da por bueno.
  const formato = Validators.pattern(`\\d{${digitos}}`);
  return {
    nombre: 'codigo',
    etiqueta: 'Código',
    valor,
    validaciones: opcional ? [formato] : [Validators.required, formato],
    errores: {
      required: 'El código es obligatorio',
      pattern: `El código tiene que tener ${digitos} dígitos`,
    },
  };
}

export function campoNombre(valor?: string): CampoFormulario {
  return {
    nombre: 'nombre',
    etiqueta: 'Nombre',
    valor,
    // Con el código (1 columna) llena la primera fila de las 5 de la rejilla.
    columnas: 4,
    // El patrón /\S/ pide al menos un carácter que no sea un espacio.
    validaciones: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    errores: {
      required: 'El nombre es obligatorio',
      pattern: 'El nombre es obligatorio',
      maxlength: 'El nombre no puede tener más de 100 caracteres',
    },
  };
}

// La comunidad es una lista con todas las comunidades. Las opciones llegan de una petición,
// por eso son una función que se lee cuando ya están.
export function campoComunidad(opciones: () => OpcionCampo[], valor?: string): CampoFormulario {
  return {
    nombre: 'comunidadId',
    etiqueta: 'Comunidad autónoma',
    valor,
    opciones,
    validaciones: [Validators.required],
    errores: { required: 'La comunidad autónoma es obligatoria' },
  };
}

// La provincia, igual que la comunidad.
export function campoProvincia(opciones: () => OpcionCampo[], valor?: string): CampoFormulario {
  return {
    nombre: 'provinciaId',
    etiqueta: 'Provincia',
    valor,
    opciones,
    validaciones: [Validators.required],
    errores: { required: 'La provincia es obligatoria' },
  };
}
