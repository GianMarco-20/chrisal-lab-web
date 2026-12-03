/* =========================================================
   IMPRESIÓN DE DOCUMENTOS (papel o "Guardar como PDF")

   Una sola vía para imprimir y para descargar: la impresión nativa del
   navegador, que pagina el HTML, repite los encabezados de tabla y genera un PDF
   con texto seleccionable.

   El pie, "Página N de M" y la identificación del paciente desde la segunda
   página se dibujan en los márgenes de @page (cajas de margen), disponibles en
   Chrome y Edge 131 o superior.
========================================================= */

const A4_ANCHO_MM = 210;
const A4_ALTO_MM = 297;
// Holgura para que un redondeo no mande a una segunda página lo que "cabe justo".
const TOLERANCIA_MM = 1;
const VERSION_MINIMA = 131;

export interface CajaMargen {
  posicion: 'top-left' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  /** Texto, una entrada por línea. Se escapa antes de llevarlo a CSS. */
  lineas: string[];
  /** Agrega "Página N de M" al final de la última línea. */
  paginacion?: boolean;
  /** Declaraciones CSS fijas del documento. Nunca interpolar aquí datos del paciente. */
  estilo: string;
}

export interface DisenoPagina {
  /** Márgenes en milímetros. */
  margen: { arriba: number; arribaPrimera: number; abajo: number; lados: number };
  /** Identificación que se repite desde la segunda página. */
  encabezado: CajaMargen;
  /** Pie de todas las páginas. */
  pie: CajaMargen[];
}

/** Escapa un texto para usarlo dentro de una cadena CSS entre comillas dobles. */
function escaparCss(texto: string): string {
  return texto
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');
}

function reglaCaja(caja: CajaMargen): string {
  let contenido = `"${caja.lineas.map(escaparCss).join('\\A ')}"`;
  if (caja.paginacion) {
    contenido += ' "   ·   Página " counter(page) " de " counter(pages)';
  }
  return `@${caja.posicion} { content: ${contenido}; white-space: pre; ${caja.estilo} }`;
}

function cssDePagina({ margen, encabezado, pie }: DisenoPagina): string {
  return [
    `@page { size: A4; margin: ${margen.arriba}mm ${margen.lados}mm ${margen.abajo}mm; ${[encabezado, ...pie].map(reglaCaja).join(' ')} }`,
    `@page :first { margin-top: ${margen.arribaPrimera}mm; @${encabezado.posicion} { content: none; } }`,
  ].join('\n');
}

/**
 * Documentos con una tabla `.res-marco` cuyo <tfoot> (la firma) debe quedar al
 * pie de la ÚLTIMA hoja y no pegado al contenido: se le da a la tabla el alto
 * exacto de las hojas que va a ocupar (variable --res-alto). Se calcula por
 * defecto: si Chrome necesita una hoja más (por bloques que no se parten), la
 * tabla simplemente crece y la firma queda donde estaba, nunca se agrega una
 * hoja en blanco. Se mide con la tabla en alto automático (.doc-midiendo).
 */
function fijarAltoDelMarco(contenedor: HTMLElement, margen: DisenoPagina['margen']) {
  const marco = contenedor.querySelector<HTMLTableElement>('.res-marco');
  const pie = marco?.tFoot;
  contenedor.style.removeProperty('--res-alto');
  if (!marco || !pie) return;

  const mm = (px: number) => (px * 25.4) / 96;
  const altoPie = mm(pie.getBoundingClientRect().height);
  const contenido = mm(marco.getBoundingClientRect().height) - altoPie;
  const primera = A4_ALTO_MM - margen.arribaPrimera - margen.abajo;
  const otras = A4_ALTO_MM - margen.arriba - margen.abajo;

  let hojas = 1;
  let capacidad = primera - altoPie;
  while (contenido > capacidad && hojas < 50) {
    hojas += 1;
    capacidad += otras - altoPie;
  }
  // El alto de la tabla cuenta el <tfoot> una sola vez, pero Chrome lo repite en
  // cada hoja: hay que descontar las repeticiones o el cuerpo se desborda a una
  // hoja de más. Además 1 mm menos, por si un redondeo manda una línea a otra hoja.
  const alto = primera + (otras - altoPie) * (hojas - 1) - TOLERANCIA_MM;
  contenedor.style.setProperty('--res-alto', `${alto}mm`);
}

/**
 * Si el documento se pasa por poco de una hoja, aplica .doc-compacta (cada
 * documento define qué espacios reduce). Solo se compacta cuando así cabe en una
 * página: si de todos modos va a ocupar varias, se imprime con el diseño normal.
 */
function ajustarCompactacion(contenedor: HTMLElement, { margen }: DisenoPagina) {
  const disponible = A4_ALTO_MM - margen.arribaPrimera - margen.abajo - TOLERANCIA_MM;
  const cabe = () => (contenedor.getBoundingClientRect().height * 25.4) / 96 <= disponible;

  contenedor.classList.remove('doc-compacta');
  contenedor.classList.add('doc-midiendo');
  // Mismo ancho útil que tendrá al imprimirse, para que el texto se corte igual.
  contenedor.style.width = `${A4_ANCHO_MM - 2 * margen.lados}mm`;
  try {
    if (!cabe()) {
      contenedor.classList.add('doc-compacta');
      if (!cabe()) contenedor.classList.remove('doc-compacta');
    }
    fijarAltoDelMarco(contenedor, margen);
  } finally {
    contenedor.classList.remove('doc-midiendo');
    contenedor.style.width = '';
  }
}

/**
 * Espera a que una imagen termine de cargar. No se usa img.decode(): puede no
 * resolverse en imágenes que no se están dibujando (la hoja está oculta) y
 * dejaría la impresión esperando.
 */
function esperarImagen(img: HTMLImageElement): Promise<void> {
  const fallo = () => new Error('No se pudo cargar una imagen del documento (logo o firma). Intente de nuevo.');
  if (img.complete) {
    return img.naturalWidth > 0 ? Promise.resolve() : Promise.reject(fallo());
  }
  return new Promise((resolve, reject) => {
    img.addEventListener('load', () => resolve(), { once: true });
    img.addEventListener('error', () => reject(fallo()), { once: true });
  });
}

/** Fuentes e imágenes (logo, firma) listas antes de medir e imprimir. */
async function esperarRecursos(contenedor: HTMLElement) {
  await document.fonts.ready;
  await Promise.all([...contenedor.querySelectorAll('img')].map(esperarImagen));
}

function navegadorCompatible(): boolean {
  // Edge y los demás basados en Chromium también incluyen "Chrome/<versión>".
  const version = /Chrome\/(\d+)/.exec(navigator.userAgent)?.[1];
  return Number(version) >= VERSION_MINIMA;
}

/** Nombre sin tildes, espacios ni símbolos, para sugerirlo al guardar el PDF. */
export function nombreDeArchivo(...partes: string[]): string {
  const limpio = partes
    .join('-')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return limpio || 'documento';
}

let limpiarImpresionAnterior: (() => void) | null = null;

interface OpcionesImpresion {
  /** Valor de data-hoja del documento a imprimir. */
  clave: string;
  diseno: DisenoPagina;
  /** El navegador lo propone como nombre al elegir "Guardar como PDF". */
  nombreArchivo: string;
}

export async function imprimirDocumento({ clave, diseno, nombreArchivo }: OpcionesImpresion): Promise<void> {
  const contenedor = document.querySelector<HTMLElement>(`.hoja-impresion[data-hoja="${clave}"]`);
  if (!contenedor) {
    throw new Error('No se encontró el documento para imprimir.');
  }
  if (
    !navegadorCompatible() &&
    !window.confirm(
      `Este navegador puede omitir el pie, la numeración y los datos del paciente en las páginas siguientes. ` +
        `Se recomienda Chrome o Edge ${VERSION_MINIMA} o superior.\n\n¿Desea imprimir de todos modos?`,
    )
  ) {
    return;
  }

  await esperarRecursos(contenedor);
  limpiarImpresionAnterior?.();
  ajustarCompactacion(contenedor, diseno);

  // Las reglas @page son globales: existen solo mientras dura la impresión. Así
  // además los datos del paciente no quedan en el documento.
  const estilo = document.createElement('style');
  estilo.textContent = cssDePagina(diseno);
  document.head.appendChild(estilo);

  const tituloAnterior = document.title;
  document.title = nombreArchivo;
  contenedor.classList.add('hoja-activa');
  document.body.classList.add('imprimiendo-informe');

  const limpiar = () => {
    window.removeEventListener('afterprint', limpiar);
    estilo.remove();
    document.title = tituloAnterior;
    contenedor.classList.remove('hoja-activa', 'doc-compacta');
    contenedor.style.removeProperty('--res-alto');
    document.body.classList.remove('imprimiendo-informe');
    limpiarImpresionAnterior = null;
  };
  limpiarImpresionAnterior = limpiar;
  window.addEventListener('afterprint', limpiar);

  try {
    window.print();
  } catch (error) {
    limpiar();
    throw error;
  }
}
