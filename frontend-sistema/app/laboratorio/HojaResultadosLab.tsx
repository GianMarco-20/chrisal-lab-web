'use client';

import { createPortal } from 'react-dom';
import type { DetalleOrden, OrdenExamen } from '../../lib/api';
import { referenciaConUnidad, type FilaImpresion } from './formatos/impresion';
import MembreteLab from './MembreteLab';
import { datosInforme } from './paginaResultadosLab';
// Reglas base de impresión (.hoja-impresion: oculta el resto de la pantalla).
import '../../lib/impresion/impresion.css';
import './hoja-resultados.css';

/* =========================================================
   HOJA IMPRIMIBLE: RESULTADO DE ANÁLISIS (laboratorio)

   Sigue el formato del laboratorio: membrete, "RESULTADO DE ANÁLISIS", nombre del
   examen, tabla con los datos del paciente, una sección por examen
   (PARÁMETRO / RESULTADO / VALOR DE REFERENCIA) y observaciones. La firma va
   al pie de todas las páginas.
   Se dibuja en un portal de <body>, oculta en pantalla. Se imprime o se guarda
   como PDF con imprimirDocumento (lib/impresion); el pie, la numeración y el
   encabezado de las páginas siguientes se definen en paginaResultadosLab.ts.
   No incluye precios, tubos ni condiciones (son de uso interno).
   La unidad y los rangos de cada examen vienen de la base de datos
   (examen_parametros); ver formatos/impresion.ts.

   Reglas de paginación (las clases están en hoja-resultados.css):
   - Las últimas filas de cada tabla van juntas, y las observaciones no se
     separan de ellas, para que no queden solas en una página.
   - En informes con varios exámenes, los cortos no se parten.
   - Si un examen continúa en otra página, se repite el encabezado de su tabla.
========================================================= */

interface Props {
  detalle: DetalleOrden;
  /** Exámenes a imprimir; sin esto se imprimen todos los de la orden. */
  examenes?: OrdenExamen[];
  /** Identifica la hoja ('completa' o 'examen-<id>') para imprimir solo esa. */
  clave?: string;
}

// Las órdenes de laboratorio no registran médico solicitante.
const MEDICO = 'PERSONAL';

/** Filas finales de una tabla que no se separan entre sí al paginar. */
const FILAS_DE_COLA = 3;
/** Hasta cuántas filas un examen se mantiene entero (en informes con varios). */
const MAX_FILAS_SIN_PARTIR = 12;
/** Con observaciones más largas que esto, el recuadro puede partirse entre páginas. */
const MAX_OBSERVACIONES_SIN_PARTIR = 900;

function FilaResultado({ fila, conResultado }: { fila: FilaImpresion; conResultado: boolean }) {
  return (
    <tr>
      <td className="res-celda-nombre">{fila.nombre}</td>
      <td className="res-celda-resultado">{conResultado ? fila.resultado : '—'}</td>
      <td className="res-celda-referencia">
        {referenciaConUnidad(fila).map((linea) => (
          <span key={linea}>{linea}</span>
        ))}
      </td>
    </tr>
  );
}

export default function HojaResultadosLab({ detalle, examenes: soloEstos, clave = 'completa' }: Props) {
  const { orden } = detalle;
  const paciente = orden.paciente;
  const sexo = paciente.sexo === 'M' ? 'Masculino' : paciente.sexo === 'F' ? 'Femenino' : '';
  const edad = paciente.edad != null ? `${paciente.edad} ${paciente.edad === 1 ? 'año' : 'años'}` : '';
  const { impresos, fecha, muestra } = datosInforme(detalle, soloEstos);
  // Una sola hoja de un examen lleva su nombre bajo el título; en un informe con
  // varios, cada examen lleva el suyo en el encabezado de su tabla.
  const unSoloExamen = impresos.length === 1;
  const observaciones = impresos.filter(({ impreso }) => impreso.observaciones);
  const cierreLargo =
    observaciones.reduce((total, { impreso }) => total + impreso.observaciones.length, 0) >
    MAX_OBSERVACIONES_SIN_PARTIR;

  const datos: [string, string, string, string][] = [
    ['Paciente', `${paciente.nombres} ${paciente.apellidos}`, 'Edad', edad],
    ['Médico', MEDICO, 'DNI', paciente.dni],
    ['Fecha', fecha, 'Sexo', sexo],
    // N° de registro = número de la orden de laboratorio.
    ['Muestra', muestra, 'N° Registro', String(orden.id)],
  ];

  return createPortal(
    <div className="hoja-impresion" data-hoja={clave} aria-hidden="true">
      <div className="res-hoja">
        {/* Marca de agua: el icono del logo, repetido en cada página */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-informe.png" alt="" className="res-marca-agua" />

        {/* El navegador repite <tfoot> en cada página que ocupa la tabla: así
            la firma sale en todas las hojas sin tapar resultados. */}
        <table className="res-marco">
          <tbody>
            <tr>
              <td>
                <MembreteLab />
                <div className="res-linea" />

                <h1 className="res-titulo">RESULTADO DE ANÁLISIS</h1>
                {unSoloExamen && <p className="res-subtitulo">{impresos[0].impreso.titulo}</p>}

                <table className="res-datos">
                  <colgroup>
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '41%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '29%' }} />
                  </colgroup>
                  <tbody>
                    {datos.map(([e1, v1, e2, v2]) => (
                      <tr key={e1}>
                        <th>{e1}</th>
                        <td>{v1}</td>
                        <th>{e2}</th>
                        <td>{v2}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {impresos.map(({ ex, impreso }) => {
                  // Un examen único puede partirse: si se mantuviera entero y no cupiera,
                  // la primera página quedaría solo con la cabecera.
                  const sinPartir = !unSoloExamen && impreso.filas.length <= MAX_FILAS_SIN_PARTIR;
                  const corte = Math.max(0, impreso.filas.length - FILAS_DE_COLA);
                  const grupos = [
                    { id: 'filas', clase: undefined, filas: impreso.filas.slice(0, corte) },
                    { id: 'cola', clase: 'res-cola', filas: impreso.filas.slice(corte) },
                  ].filter((grupo) => grupo.filas.length > 0);

                  return (
                    <section key={ex.id} className={sinPartir ? 'res-examen res-examen-sin-partir' : 'res-examen'}>
                      <table className="res-tabla">
                        <colgroup>
                          <col style={{ width: '33%' }} />
                          <col style={{ width: '32%' }} />
                          <col style={{ width: '35%' }} />
                        </colgroup>
                        {/* El navegador repite <thead> en cada página que ocupe la tabla. */}
                        <thead>
                          {!unSoloExamen && (
                            <tr>
                              <th colSpan={3} className="res-nombre-examen">
                                {impreso.titulo}
                              </th>
                            </tr>
                          )}
                          <tr>
                            <th colSpan={3} className="res-banda">
                              {ex.examen.categoria?.nombre ?? impreso.titulo}
                            </th>
                          </tr>
                          <tr className="res-columnas">
                            <th>Parámetro</th>
                            <th>Resultado</th>
                            <th>Valor de referencia</th>
                          </tr>
                        </thead>
                        {grupos.map((grupo) => (
                          <tbody key={grupo.id} className={grupo.clase}>
                            {grupo.filas.map((fila) => (
                              <FilaResultado key={fila.nombre} fila={fila} conResultado={Boolean(ex.resultado)} />
                            ))}
                          </tbody>
                        ))}
                      </table>
                    </section>
                  );
                })}

                <div className={cierreLargo ? 'res-cierre res-cierre-largo' : 'res-cierre'}>
                  <div className="res-obs">
                    <div className="res-obs-titulo">Observaciones</div>
                    <div className="res-obs-cuerpo">
                      {observaciones.map(({ ex, impreso }) => (
                        <p key={ex.id}>
                          {!unSoloExamen && <strong>{impreso.titulo}: </strong>}
                          {impreso.observaciones}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td>
                {/* Firma y sello del tecnólogo médico (foto sin fondo, en public/) */}
                <div className="res-firma">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/tecnologo-firma.png" alt="Firma y sello del tecnólogo médico" className="res-sello" />
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>,
    document.body,
  );
}
