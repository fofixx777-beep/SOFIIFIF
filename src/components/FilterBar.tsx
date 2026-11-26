import { Accessibility, RotateCcw, Search } from 'lucide-react';
import type { SpaceFilters } from '../types/greenair';

interface FilterBarProps {
  filters: SpaceFilters;
  activities: string[];
  accessibilityFeatures: string[];
  totalCount: number;
  filteredCount: number;
  onChange: (next: SpaceFilters) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  activities,
  accessibilityFeatures,
  totalCount,
  filteredCount,
  onChange,
  onReset,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.activity !== 'todas' ||
    filters.accessibilityFeature !== 'todas' ||
    filters.onlyAccessibleTrails;

  return (
    <section
      aria-label="Filtros del catálogo"
      className="bg-white border border-[#e2e8e5] rounded-xl p-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label
            htmlFor="filter-search"
            className="block text-xs font-medium text-[#4a5d54] mb-1.5"
          >
            Buscar espacio o servicio
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#6c7f75] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="search"
              value={filters.query}
              onChange={(e) =>
                onChange({ ...filters, query: e.target.value })
              }
              placeholder="Ej. Ñu Guasu, ciclismo, bebederos..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg text-[#0f1f18] placeholder:text-[#7c8e85] focus:outline-none focus:border-[#156144] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="filter-activity"
            className="block text-xs font-medium text-[#4a5d54] mb-1.5"
          >
            Filtrar por actividad
          </label>
          <select
            id="filter-activity"
            value={filters.activity}
            onChange={(e) =>
              onChange({ ...filters, activity: e.target.value })
            }
            className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg text-[#0f1f18] focus:outline-none focus:border-[#156144] focus:bg-white transition-colors"
          >
            <option value="todas">Todas las actividades</option>
            {activities.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="filter-accessibility"
            className="block text-xs font-medium text-[#4a5d54] mb-1.5"
          >
            Filtrar por accesibilidad
          </label>
          <select
            id="filter-accessibility"
            value={filters.accessibilityFeature}
            onChange={(e) =>
              onChange({ ...filters, accessibilityFeature: e.target.value })
            }
            className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg text-[#0f1f18] focus:outline-none focus:border-[#156144] focus:bg-white transition-colors"
          >
            <option value="todas">Toda accesibilidad</option>
            {accessibilityFeatures.map((acc) => (
              <option key={acc} value={acc}>
                {acc}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 flex items-center gap-2">
          <button
            type="button"
            aria-pressed={filters.onlyAccessibleTrails}
            onClick={() =>
              onChange({
                ...filters,
                onlyAccessibleTrails: !filters.onlyAccessibleTrails,
              })
            }
            className={`w-full h-10 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filters.onlyAccessibleTrails
                ? 'bg-[#156144] text-white border-[#156144]'
                : 'bg-[#f7f9f8] text-[#284035] border-[#dce4e0] hover:border-[#156144]'
            }`}
          >
            <Accessibility className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Senderos accesibles</span>
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-[#eef2f0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#54685e]">
        <span className="tabular-nums">
          Mostrando <strong className="text-[#0f1f18]">{filteredCount}</strong> de{' '}
          <strong className="text-[#0f1f18]">{totalCount}</strong> espacios registrados
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#156144] hover:underline cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpiar filtros</span>
          </button>
        )}
      </div>
    </section>
  );
}
