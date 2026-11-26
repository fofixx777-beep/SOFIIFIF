import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  RefreshCw,
  Wind,
} from 'lucide-react';
import type { AirQualityReading, RecreationalSpace } from '../types/greenair';

interface AirQualityPanelProps {
  space: RecreationalSpace | null;
  reading: AirQualityReading | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

function getSeverityStyles(severity: AirQualityReading['aqiSeverity']) {
  switch (severity) {
    case 'good':
      return {
        text: 'text-[#156144]',
        bg: 'bg-[#eef6f2]',
        border: 'border-[#c5dfd2]',
        Icon: CheckCircle2,
      };
    case 'moderate':
      return {
        text: 'text-[#92400e]',
        bg: 'bg-[#fef3c7]',
        border: 'border-[#fde68a]',
        Icon: Wind,
      };
    case 'unhealthy-sensitive':
    case 'unhealthy':
      return {
        text: 'text-[#991b1b]',
        bg: 'bg-[#fee2e2]',
        border: 'border-[#fecaca]',
        Icon: AlertTriangle,
      };
    default:
      return {
        text: 'text-[#4a5d54]',
        bg: 'bg-[#f1f5f3]',
        border: 'border-[#dce4e0]',
        Icon: Wind,
      };
  }
}

export function AirQualityPanel({
  space,
  reading,
  loading,
  error,
  onRetry,
}: AirQualityPanelProps) {
  return (
    <section
      id="calidad-aire"
      aria-label="Panel de calidad del aire"
      className="scroll-mt-20 bg-white border border-[#e2e8e5] rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#eef2f0]">
        <div>
          <h2 className="text-sm font-semibold text-[#0f1f18]">
            Calidad del aire en tiempo real
          </h2>
          <p className="text-xs text-[#54685e] mt-0.5">
            {space
              ? `Medición satelital y de estación para ${space.name}`
              : 'Selecciona una ubicación para consultar datos ambientales reales'}
          </p>
        </div>

        {space && (
          <button
            type="button"
            onClick={onRetry}
            disabled={loading}
            aria-label="Actualizar medición de calidad del aire"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#284035] bg-[#f7f9f8] hover:bg-[#e9f0ec] border border-[#dce4e0] rounded-lg transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Actualizar</span>
          </button>
        )}
      </div>

      {!space && (
        <div className="py-8 text-center text-xs text-[#54685e]">
          Elige un parque o plaza para consultar su índice de calidad del aire y partículas.
        </div>
      )}

      {space && loading && (
        <div className="mt-4 space-y-3 animate-pulse" aria-busy="true">
          <div className="h-16 bg-[#eef3f0] rounded-lg" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="h-14 bg-[#f3f6f4] rounded-lg" />
            <div className="h-14 bg-[#f3f6f4] rounded-lg" />
            <div className="h-14 bg-[#f3f6f4] rounded-lg" />
          </div>
          <div className="h-4 bg-[#f3f6f4] rounded w-2/3" />
        </div>
      )}

      {space && !loading && error && (
        <div
          role="alert"
          className="mt-4 p-4 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 text-xs">
              <p className="font-semibold">Error al consultar la API ambiental</p>
              <p className="mt-1 text-[#7f1d1d]">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-2.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#fca5a5] text-[#991b1b] rounded-md hover:bg-[#fee2e2] transition-colors cursor-pointer"
              >
                Reintentar consulta
              </button>
            </div>
          </div>
        </div>
      )}

      {space && !loading && !error && reading && !reading.available && (
        <div className="mt-4 p-4 rounded-lg bg-[#f7f9f8] border border-[#dce4e0] text-[#3b5247]">
          <div className="flex items-start gap-2.5">
            <CloudOff className="w-4 h-4 shrink-0 mt-0.5 text-[#54685e]" aria-hidden="true" />
            <div className="text-xs">
              <p className="font-semibold text-[#0f1f18]">
                Sin cobertura para estas coordenadas
              </p>
              <p className="mt-1">
                {reading.message ||
                  'No existen mediciones disponibles en el proveedor ambiental para la ubicación seleccionada.'}
              </p>
              <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[#54685e]">
                Coordenadas consultadas: {reading.latitude.toFixed(4)},{' '}
                {reading.longitude.toFixed(4)} · Fuente: {reading.source}
              </p>
            </div>
          </div>
        </div>
      )}

      {space && !loading && !error && reading && reading.available && (
        <div className="mt-4 space-y-4">
          {(() => {
            const style = getSeverityStyles(reading.aqiSeverity);
            const StatusIcon = style.Icon;
            return (
              <div
                className={`p-4 rounded-lg border ${style.bg} ${style.border} flex flex-wrap items-center justify-between gap-4`}
              >
                <div>
                  <p className="text-xs font-medium text-[#4a5d54]">
                    Índice de Calidad del Aire ({reading.aqiScale})
                  </p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-3xl font-bold font-mono tabular-nums text-[#0f1f18]">
                      {reading.aqi !== null ? reading.aqi : '—'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${style.text}`}
                    >
                      <StatusIcon className="w-4 h-4" aria-hidden="true" />
                      <span>{reading.aqiCategory}</span>
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right text-xs text-[#3b5247] space-y-0.5">
                  <p>
                    PM2.5:{' '}
                    <strong className="font-mono tabular-nums text-[#0f1f18]">
                      {reading.pm25 !== null ? `${reading.pm25} ${reading.unit}` : 'N/D'}
                    </strong>
                  </p>
                  <p>
                    PM10:{' '}
                    <strong className="font-mono tabular-nums text-[#0f1f18]">
                      {reading.pm10 !== null ? `${reading.pm10} ${reading.unit}` : 'N/D'}
                    </strong>
                  </p>
                </div>
              </div>
            );
          })()}

          {reading.pollutants.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {reading.pollutants.map((p) => (
                <div
                  key={p.code}
                  className="p-2.5 rounded-lg bg-[#f7f9f8] border border-[#e6ece9]"
                >
                  <p className="text-[11px] font-medium text-[#54685e]">
                    {p.code}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-[#0f1f18]">
                    {p.value !== null ? p.value : 'N/D'}
                  </p>
                  <p className="text-[11px] text-[#6b7e74]">{p.unit}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#eef2f0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#54685e]">
            <span>
              Medición:{' '}
              <strong className="font-mono tabular-nums text-[#284035]">
                {reading.measuredAt || 'Hora no informada'}
              </strong>
              {reading.timezone ? ` (${reading.timezone})` : ''}
            </span>
            <span>Fuente: {reading.source}</span>
          </div>
        </div>
      )}
    </section>
  );
}
