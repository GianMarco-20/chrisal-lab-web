'use client';

import {
  calcularEdadDesdeForm,
  type EstadoEdadForm,
  type TipoEdadPaciente,
} from '../lib/edad';

interface Props {
  value: EstadoEdadForm;
  onChange: (next: EstadoEdadForm) => void;
  idPrefix?: string;
}

export default function CampoEdadPaciente({ value, onChange, idPrefix = 'paciente' }: Props) {
  const cambiarTipo = (tipo: TipoEdadPaciente) => {
    if (tipo === value.tipoEdad) return;
    if (tipo === 'menor') {
      const n = Number(value.edadAnios);
      const aniosValidos = Number.isFinite(n) && n >= 0 && n < 18 ? String(Math.floor(n)) : '';
      onChange({ tipoEdad: 'menor', edadAnios: aniosValidos, edadMeses: '' });
    } else {
      const n = Number(value.edadAnios);
      const aniosValidos = Number.isFinite(n) && n >= 18 && n <= 120 ? String(n) : '';
      onChange({ tipoEdad: 'mayor', edadAnios: aniosValidos, edadMeses: '' });
    }
  };

  const previewMenor =
    value.tipoEdad === 'menor' &&
    (value.edadAnios.trim() !== '' || value.edadMeses.trim() !== '')
      ? calcularEdadDesdeForm(value)
      : null;

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`${idPrefix}-edad-anios`}
          className="text-sm font-semibold text-gray-700"
        >
          Edad *
        </label>

        <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => cambiarTipo('mayor')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              value.tipoEdad === 'mayor'
                ? 'bg-[#0d7a71] text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Mayor de edad
          </button>
          <button
            type="button"
            onClick={() => cambiarTipo('menor')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              value.tipoEdad === 'menor'
                ? 'bg-[#0d7a71] text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Menor de edad
          </button>
        </div>
      </div>

      {value.tipoEdad === 'mayor' ? (
        <input
          id={`${idPrefix}-edad-anios`}
          type="number"
          required
          min={18}
          max={120}
          step="any"
          inputMode="decimal"
          value={value.edadAnios}
          onChange={(e) => onChange({ ...value, edadAnios: e.target.value })}
          placeholder="Años (18 a 120, permite decimales)"
          className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-[#0d7a71] focus:ring-2 focus:ring-[#0d7a71]/15"
        />
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`${idPrefix}-edad-anios`}
                className="mb-1 block text-xs font-medium text-gray-600"
              >
                Años (0–17)
              </label>
              <input
                id={`${idPrefix}-edad-anios`}
                type="number"
                required={value.edadMeses.trim() === ''}
                min={0}
                max={17}
                step={1}
                inputMode="numeric"
                value={value.edadAnios}
                onChange={(e) => onChange({ ...value, edadAnios: e.target.value })}
                placeholder="0–17"
                className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-[#0d7a71] focus:ring-2 focus:ring-[#0d7a71]/15"
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-edad-meses`}
                className="mb-1 block text-xs font-medium text-gray-600"
              >
                Meses (0–11)
              </label>
              <input
                id={`${idPrefix}-edad-meses`}
                type="number"
                min={0}
                max={11}
                step={1}
                inputMode="numeric"
                value={value.edadMeses}
                onChange={(e) => onChange({ ...value, edadMeses: e.target.value })}
                placeholder="0–11"
                className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none focus:border-[#0d7a71] focus:ring-2 focus:ring-[#0d7a71]/15"
              />
            </div>
          </div>

          {previewMenor?.ok && (
            <p className="text-xs font-medium text-[#0d7a71]">
              Edad calculada para registro: <span className="font-bold">{previewMenor.edad} años</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
