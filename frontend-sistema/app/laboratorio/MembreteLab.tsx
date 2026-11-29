/* =========================================================
   MEMBRETE DEL INFORME DE LABORATORIO

   Recuadro verde con el logo, el nombre del laboratorio, los iconos y los
   teléfonos de WhatsApp. Está dibujado en SVG (el texto sale nítido al
   imprimir y no depende del ancho de la hoja). Las coordenadas se tomaron del
   resultado de referencia de la clínica.
========================================================= */

// REVISAR con la clínica: transcritos del resultado de referencia.
const TELEFONOS = ['978162605', '994776304'];

const AZUL = '#1f66a8';
const SERIF = "'Times New Roman', Times, serif";
const SANS = 'Arial, Helvetica, sans-serif';
const TITULAR = "'Arial Black', Arial, Helvetica, sans-serif";

export default function MembreteLab() {
  return (
    <svg
      className="res-membrete"
      viewBox="50 45 1410 265"
      role="img"
      aria-label={`CHRISAL-LAB, Laboratorio Clínico. WhatsApp ${TELEFONOS.join(' y ')}`}
    >
      <rect x="53" y="48" width="1404" height="259" fill="#fff" stroke="#6cb33f" strokeWidth="6" />

      {/* Icono del laboratorio */}
      <image href="/logo-informe.png" x="130" y="70" width="214" height="218" />

      <text x="360" y="193" textLength="456" lengthAdjust="spacingAndGlyphs" fontFamily={TITULAR} fontSize="66" fontWeight="900" fill={AZUL}>
        CHRISAL-LAB
      </text>
      <text x="387" y="250" textLength="380" lengthAdjust="spacingAndGlyphs" fontFamily={SERIF} fontSize="31" fontWeight="700" fill="#4a8c3f">
        LABORATORIO CLINICO
      </text>
      <text x="414" y="291" textLength="208" lengthAdjust="spacingAndGlyphs" fontFamily={SANS} fontSize="22" fontWeight="700" fill="#d62f2f">
        CHRISAL-LAB S.A.C
      </text>

      {/* Iconos: estetoscopio, cuidado, microscopio, monitor, vacuna y profesional */}
      <g fill="none" stroke="#4d86bd" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(882 92)">
          <path d="M8 4H3v21a15 15 0 0 0 30 0V4h-5M18 40v8a13 13 0 0 0 26 0v-9" />
          <circle cx="44" cy="31" r="8" />
        </g>
        <g transform="translate(956 92)">
          <path d="M28 38C12 28 8 20 8 13a10 10 0 0 1 20-2 10 10 0 0 1 20 2c0 7-4 15-20 25ZM28 14v13M21.500 20.500h13M2 52l14-7 16 9 24-15" />
        </g>
        <g transform="translate(1036 92)">
          <path d="m14 2 12 6-12 24-12-6ZM8 30l-3 7M22 17a19 19 0 0 1 7 36M2 62h45M7 51h25" />
        </g>
        <g transform="translate(1110 92)">
          <rect x="2" y="2" width="54" height="62" rx="5" />
          <path d="M10 12h38v34H10ZM13 31h9l4-11 7 22 4-11h8M24 56h10" />
        </g>
        <g transform="translate(1192 90)">
          <path d="m2 64 14-14M12 42l12 12 28-28-12-12ZM40 14l8-8M46 4l14 14M24 31l6 6" />
          <path d="M44 44h16v22H44ZM46 38h12v6H46Z" />
        </g>
        <g transform="translate(1276 92)">
          <circle cx="29" cy="19" r="13" />
          <path d="M16 16h26M2 63c0-18 10-26 27-26s27 8 27 26ZM20 40l9 12 9-12M16 54h6" />
        </g>
      </g>

      {/* Teléfonos de WhatsApp */}
      <rect x="927" y="195" width="353" height="91" rx="42" fill={AZUL} />
      <g transform="translate(962 213) scale(2.3)" fill="#fff">
        <path
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinejoin="round"
          d="M12 2a10 10 0 0 0-8.600 15L2 22l5.200-1.400A10 10 0 1 0 12 2Z"
        />
        <path d="M8.500 7c.6 0 1-.1 1.400.9l.8 2c.1.4-.7 1.100-.8 1.400.9 1.900 2.400 3.200 4.200 4 .4-.3.9-1.300 1.300-1.300l2.100 1c.3.800-.4 2.100-1.500 2.400-1.100.4-2.500.4-4.600-.6-2.700-1.200-5-4.200-5.100-5.500-.1-1.700.9-3.100 1.500-3.700.2-.4.4-.6.7-.6Z" />
      </g>
      {TELEFONOS.map((telefono, i) => (
        <text key={telefono} x="1035" y={236 + i * 36} textLength="198" lengthAdjust="spacingAndGlyphs" fontFamily={SANS} fontSize="35" fontWeight="700" fill="#fff">
          {telefono}
        </text>
      ))}
    </svg>
  );
}
