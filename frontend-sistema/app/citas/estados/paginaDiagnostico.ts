/* =========================================================
   INFORME DE ATENCIÓN MÉDICA: diseño de página

   Márgenes, franja institucional en todas las páginas (teléfono, dirección y
   numeración) y encabezado con la identificación del paciente desde la segunda.
========================================================= */

import type { DisenoPagina } from '../../../lib/impresion/imprimirDocumento';
import { type CitaModal, formatFecha, formatHora } from './ModalBase';

const TELEFONO = '978 162 605';
const DIRECCION =
  'Psje. Plaza De Armas (Espalda de la iglesia San Pedro A 1/2 cdra. de la Demuna) · Mala';

const FUENTE = 'Arial, Helvetica, sans-serif';
// Las dos cajas del pie forman una sola franja: azul con filete verde.
const FRANJA = 'background: #2b3658; border-top: 1.5mm solid #279a38; color: #fff; vertical-align: middle;';

export function paginaDiagnostico(cita: CitaModal): DisenoPagina {
  const emitido = new Date().toLocaleString('es-PE', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Lima',
  });

  return {
    // Sin márgenes laterales para que la franja llegue a los bordes; el texto
    // lleva su propio margen interior (.hoja).
    margen: { arriba: 18, arribaPrimera: 0, abajo: 24, lados: 0 },
    encabezado: {
      posicion: 'top-left',
      lineas: [
        `POLICLÍNICO CHRISAL  ·  ${cita.paciente}  ·  DNI ${cita.dni}  ·  ${cita.hc}`,
        `Fecha de atención: ${formatFecha(cita.fecha)} · ${formatHora(cita.hora)}  ·  ${cita.especialidad}`,
      ],
      estilo: `width: 100%; font: 8pt/1.4 ${FUENTE}; color: #2b3658; text-align: left; vertical-align: bottom; padding: 0 18mm 4mm;`,
    },
    pie: [
      {
        posicion: 'bottom-left',
        lineas: [TELEFONO],
        estilo: `${FRANJA} width: 52mm; font: 800 13pt ${FUENTE}; text-align: left; padding-left: 18mm;`,
      },
      {
        posicion: 'bottom-right',
        lineas: [DIRECCION, `Emitido: ${emitido}`],
        paginacion: true,
        estilo: `${FRANJA} width: 158mm; font: 7.5pt/1.6 ${FUENTE}; text-align: right; padding-right: 8mm;`,
      },
    ],
  };
}
