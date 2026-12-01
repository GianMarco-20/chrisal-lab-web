export type TipoEdadPaciente = 'mayor' | 'menor';

export interface EstadoEdadForm {
  tipoEdad: TipoEdadPaciente;
  edadAnios: string;
  edadMeses: string;
}

export const EDAD_FORM_INICIAL: EstadoEdadForm = {
  tipoEdad: 'mayor',
  edadAnios: '',
  edadMeses: '',
};

/**
 * Calcula la edad decimal (en años, hasta 2 decimales) a partir del formulario.
 * - Mayor de edad: acepta decimales directamente (18 a 120).
 * - Menor de edad: combina años (0-17) y meses (0-11), ej. 12 años y 6 meses = 12.5.
 */
export function calcularEdadDesdeForm(
  estado: EstadoEdadForm,
): { ok: true; edad: number } | { ok: false; error: string } {
  if (estado.tipoEdad === 'mayor') {
    const texto = estado.edadAnios.trim().replace(',', '.');
    if (texto === '') {
      return { ok: false, error: 'Ingrese la edad del paciente (entre 18 y 120 años).' };
    }
    const valor = Number(texto);
    if (!Number.isFinite(valor)) {
      return { ok: false, error: 'Ingrese una edad válida.' };
    }
    if (valor < 18 || valor > 120) {
      return {
        ok: false,
        error: 'Para mayor de edad ingrese entre 18 y 120 años (o seleccione Menor de edad).',
      };
    }
    return { ok: true, edad: Math.round(valor * 100) / 100 };
  }

  const aniosTxt = estado.edadAnios.trim();
  const mesesTxt = estado.edadMeses.trim();

  if (aniosTxt === '' && mesesTxt === '') {
    return { ok: false, error: 'Ingrese la edad en años y/o meses.' };
  }

  const anios = aniosTxt === '' ? 0 : Number(aniosTxt);
  if (!Number.isInteger(anios) || anios < 0 || anios > 17) {
    return {
      ok: false,
      error: 'Para menor de edad, los años deben ser un número entero entre 0 y 17.',
    };
  }

  const meses = mesesTxt === '' ? 0 : Number(mesesTxt);
  if (!Number.isInteger(meses) || meses < 0 || meses > 11) {
    return {
      ok: false,
      error: 'Los meses deben ser un número entero entre 0 y 11.',
    };
  }

  const edadDecimal = Math.round((anios + meses / 12) * 100) / 100;
  return { ok: true, edad: edadDecimal };
}

/**
 * Convierte una edad numérica guardada en BD (ej. 12.5 o 35) al estado del formulario.
 */
export function descomponerEdadAForm(edad: number | null | undefined): EstadoEdadForm {
  if (edad === null || edad === undefined || Number.isNaN(Number(edad))) {
    return { ...EDAD_FORM_INICIAL };
  }
  const valor = Number(edad);
  if (valor < 18) {
    let anios = Math.floor(valor);
    let meses = Math.round((valor - anios) * 12);
    if (meses >= 12) {
      anios += 1;
      meses = 0;
    }
    if (anios >= 18) {
      return { tipoEdad: 'mayor', edadAnios: String(anios), edadMeses: '' };
    }
    return {
      tipoEdad: 'menor',
      edadAnios: String(anios),
      edadMeses: String(meses),
    };
  }
  return {
    tipoEdad: 'mayor',
    edadAnios: String(valor),
    edadMeses: '',
  };
}

/**
 * Formatea la edad para reportes y mensajes (ej. 12.5 -> "12 años y 6 meses", 0.5 -> "6 meses").
 */
export function formatearEdad(edad: number | null | undefined): string {
  if (edad === null || edad === undefined || Number.isNaN(Number(edad))) return '';
  const valor = Number(edad);

  if (valor < 18 && !Number.isInteger(valor)) {
    let anios = Math.floor(valor);
    let meses = Math.round((valor - anios) * 12);
    if (meses >= 12) {
      anios += 1;
      meses = 0;
    }
    if (anios === 0) {
      return `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
    }
    if (meses === 0) {
      return `${anios} ${anios === 1 ? 'año' : 'años'}`;
    }
    return `${anios} ${anios === 1 ? 'año' : 'años'} y ${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  }

  return `${valor} ${valor === 1 ? 'año' : 'años'}`;
}
