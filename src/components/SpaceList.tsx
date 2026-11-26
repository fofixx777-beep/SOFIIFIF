import { Accessibility, MapPin, Pencil, Trash2 } from 'lucide-react';
import type { RecreationalSpace } from '../types/greenair';

interface SpaceListProps {
  spaces: RecreationalSpace[];
  selectedId: string | null;
  loading: boolean;
  onSelect: (space: RecreationalSpace) => void;
  onEdit: (space: RecreationalSpace) => void;
  onDelete: (space: RecreationalSpace) => void;
  onResetFilters: () => void;
}

export function SpaceList({
  spaces,
  selectedId,
  loading,
  onSelect,
  onEdit,
  onDelete,
  onResetFilters,
}: SpaceListProps) {
  if (loading) {
    return (
      <div className="bg-white border border-[#e2e8e5] rounded-xl divide-y divide-[#eef2f0]">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="p-4 animate-pulse space-y-2">
            <div className="h-4 bg-[#e7eeea] rounded w-2/3" />
            <div className="h-3 bg-[#eef3f0] rounded w-5/6" />
            <div className="h-3 bg-[#eef3f0] rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (spaces.length === 0) {
    return (
      <div className="bg-white border border-[#e2e8e5] rounded-xl p-8 text-center">
        <p className="text-sm font-semibold text-[#0f1f18]">
          Ningún espacio coincide con los filtros seleccionados
        </p>
        <p className="text-xs text-[#54685e] mt-1">
          Prueba cambiando la actividad o el criterio de accesibilidad.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#156144] hover:bg-[#114e36] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          Limpiar filtros
        </button>
      </div>
    );
  }

  return (
    <div
      id="catalogo"
      className="scroll-mt-20 bg-white border border-[#e2e8e5] rounded-xl divide-y divide-[#eef2f0] overflow-hidden"
    >
      <div className="px-4 py-3 bg-[#fbfdfc] border-b border-[#e2e8e5] flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#0f1f18]">
          Catálogo de espacios
        </h2>
        <span className="text-xs font-mono tabular-nums text-[#54685e]">
          {spaces.length} {spaces.length === 1 ? 'resultado' : 'resultados'}
        </span>
      </div>

      <ul className="divide-y divide-[#eef2f0] max-h-[540px] overflow-y-auto">
        {spaces.map((space) => {
          const isSelected = space.id === selectedId;
          return (
            <li
              key={space.id}
              className={`transition-colors ${
                isSelected ? 'bg-[#eef6f2]' : 'bg-white hover:bg-[#f7f9f8]'
              }`}
            >
              <div className="p-4 flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelect(space)}
                  aria-current={isSelected ? 'true' : undefined}
                  className="flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#156144] rounded"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#0f1f18] leading-snug">
                      {space.name}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[#54685e] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-[#6b7e74]" aria-hidden="true" />
                    <span className="line-clamp-1">{space.address}</span>
                  </p>

                  <p className="mt-1.5 text-xs text-[#3b5247]">
                    {space.activities.slice(0, 4).join(' · ')}
                    {space.activities.length > 4
                      ? ` · +${space.activities.length - 4}`
                      : ''}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#54685e]">
                    {space.hasAccessibleTrails && (
                      <span className="inline-flex items-center gap-1 font-medium text-[#156144]">
                        <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Senderos accesibles</span>
                      </span>
                    )}
                    <span className="font-mono text-[11px] tabular-nums text-[#6b7e74]">
                      {space.latitude.toFixed(4)}, {space.longitude.toFixed(4)}
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit(space)}
                    aria-label={`Editar ${space.name}`}
                    title={`Editar ${space.name}`}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#4a5d54] hover:text-[#0f1f18] hover:bg-[#e5eee9] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(space)}
                    aria-label={`Eliminar ${space.name}`}
                    title={`Eliminar ${space.name}`}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#6c7f75] hover:text-[#b91c1c] hover:bg-[#fee2e2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
