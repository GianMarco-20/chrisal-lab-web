/* =========================================================
   INFORME DE RESULTADOS: datos comunes y diseño de página

   Lo usan la hoja (HojaResultadosLab) y quien manda a imprimir
   (DetalleOrdenLab): márgenes, pie en todas las páginas y encabezado con la
   identificación del paciente desde la segunda.
========================================================= */

import type { DetalleOrden, OrdenExamen } from '../../lib/api';
import type { DisenoPagina } from '../../lib/impresion/imprimirDocumento';
import { prepararExamen } from './formatos/impresion';

// Datos fijos del laboratorio, como figuran en el resultado de referencia.
const SEDES =
  'Mala Sedes: Jr. Real N°424 · Cel: 961353994 · Psje. Plaza de Armas (Espaldas de la Iglesia San Pedro) · Cel: 978162605';
const HORARIO =
  'Horario de atención: Lunes a Viernes 7:00 am – 7:00 pm  /  Sábados y Domingos 8:00 am – 1:00 pm';

function fechaCorta(iso: string | null | undefined) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Lima',
  });
}

/** Lo que muestra el informe para los exámenes pedidos (sin "soloEstos", todos). */
export function datosInforme(detalle: DetalleOrden, soloEstos?: OrdenExamen[]) {
  const { orden } = detalle;
  const impresos = (soloEstos ?? detalle.examenes).map((ex) => ({
    ex,
    impreso: prepararExamen(ex.examen, ex.resultado, ex.examen.detalle?.muestra),
  }));
  // Un examen suelto lleva la fecha en que se registró su resultado; el informe
  // completo, la de resultados completos de la orden.
  const fecha = fechaCorta(
    soloEstos?.length === 1 && soloEstos[0].resultado
      ? soloEstos[0].resultado.fechaRegistro
      : (orden.fechaResultado ?? orden.fechaMuestra),
  );
  return {
    impresos,
    fecha,
    fechaMuestra: fechaCorta(orden.fechaMuestra),
    // Muestras distintas de los exámenes impresos ("Suero", "Suero, Orina").
    muestra: [...new Set(impresos.map(({ impreso }) => impreso.muestra).filter(Boolean))].join(', '),
  };
}

const FUENTE = "Calibri, Carlito, 'Segoe UI', Arial, sans-serif";

export function paginaResultadosLab(detalle: DetalleOrden, soloEstos?: OrdenExamen[]): DisenoPagina {
  const { orden } = detalle;
  const { paciente } = orden;
  const { impresos, fecha, fechaMuestra, muestra } = datosInforme(detalle, soloEstos);
  const emitido = new Date().toLocaleString('es-PE', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Lima',
  });

  const fechas = [
    fechaMuestra && `Fecha de muestra: ${fechaMuestra}`,
    fecha && `Fecha de informe: ${fecha}`,
    muestra && `Muestra: ${muestra}`,
    // Con un solo examen, su nombre no está en el encabezado de la tabla.
    impresos.length === 1 && impresos[0].impreso.titulo,
  ].filter(Boolean);

  return {
    margen: { arriba: 18, arribaPrimera: 10, abajo: 24, lados: 16 },
    encabezado: {
      posicion: 'top-left',
      lineas: [
        `CHRISAL-LAB  ·  ${paciente.nombres} ${paciente.apellidos}  ·  DNI ${paciente.dni}  ·  N° Registro ${orden.id}`,
        fechas.join('  ·  '),
      ],
      estilo: `font: 8pt/1.4 ${FUENTE}; color: #1f3a5f; vertical-align: bottom; padding-bottom: 3mm;`,
    },
    pie: [
      {
        posicion: 'bottom-center',
        lineas: [SEDES, HORARIO, `Emitido: ${emitido}`],
        paginacion: true,
        estilo:
          `width: 100%; font: 7.5pt/1.4 ${FUENTE}; color: #000; text-align: center; vertical-align: top; ` +
          'margin-top: 3mm; padding-top: 2mm; border-top: 0.6mm solid #8fc3c3;',
      },
    ],
  };
}
