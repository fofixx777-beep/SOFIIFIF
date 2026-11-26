import {
  Accessibility,
  Clock,
  MapPin,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import type { RecreationalSpace } from '../types/greenair';

interface SpaceDetailPanelProps {
  space: RecreationalSpace | null;
  onEdit: (space: RecreationalSpace) => void;
  onDelete: (space: RecreationalSpace) => void;
}

export function SpaceDetailPanel({
  space,
  onEdit,
  onDelete,
}: SpaceDetailPanelProps) {
  if (!space) {
    return (
      <section className="bg-white border border-[#e2e8e5] rounded-xl p-6 text-center">
        <p className="text-sm font-medium text-[#3b5247]">
          Selecciona un parque o plaza en el catálogo o en el mapa para ver su ficha completa.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label={`Detalle de ${space.name}`}
      className="bg-white border border-[#e2e8e5] rounded-xl p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#eef2f0]">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-lg font-bold text-[#0f1f18] leading-tight">
              {space.name}
            </h2>
            {space.hasAccessibleTrails && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#156144]">
                <Accessibility className="w-4 h-4" aria-hidden="true" />
                <span>Senderos accesibles</span>
              </span>
            )}
          </div>
          {space.description && (
            <p className="mt-2 text-sm text-[#4a5d54] leading-relaxed">
              {space.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(space)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#284035] bg-[#f7f9f8] hover:bg-[#e9f0ec] border border-[#dce4e0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Editar</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(space)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#991b1b] bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fecaca] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Eliminar</span>
          </button>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-xs font-medium text-[#54685e] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Dirección</span>
          </dt>
          <dd className="mt-1 text-[#0f1f18]">{space.address}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#54685e] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Horario</span>
          </dt>
          <dd className="mt-1 text-[#0f1f18]">{space.schedule}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#54685e] flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Contacto</span>
          </dt>
          <dd className="mt-1 text-[#0f1f18]">
            {space.contact || 'No especificado'}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#54685e]">Coordenadas</dt>
          <dd className="mt-1 font-mono text-xs tabular-nums text-[#0f1f18]">
            {space.latitude.toFixed(6)}, {space.longitude.toFixed(6)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 pt-4 border-t border-[#eef2f0] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div>
          <h3 className="font-semibold text-[#3b5247] mb-1">Actividades</h3>
          <p className="text-[#0f1f18] leading-relaxed">
            {space.activities.length > 0
              ? space.activities.join(' · ')
              : 'No especificadas'}
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-[#3b5247] mb-1">Accesibilidad</h3>
          <p className="text-[#0f1f18] leading-relaxed">
            {space.accessibility.length > 0
              ? space.accessibility.join(' · ')
              : 'Sin atributos registrados'}
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-[#3b5247] mb-1">Servicios</h3>
          <p className="text-[#0f1f18] leading-relaxed">
            {space.services.length > 0
              ? space.services.join(' · ')
              : 'Sin servicios registrados'}
          </p>
        </div>
      </div>
    </section>
  );
}
