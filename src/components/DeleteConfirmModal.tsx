import { AlertTriangle, X } from 'lucide-react';
import type { RecreationalSpace } from '../types/greenair';

interface DeleteConfirmModalProps {
  space: RecreationalSpace | null;
  deleting: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteConfirmModal({
  space,
  deleting,
  error,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!space) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f1f18]/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
    >
      <div className="bg-white border border-[#dce4e0] rounded-xl w-full max-w-md shadow-xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[#991b1b]">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 id="delete-confirm-title" className="text-base font-bold">
              Confirmar eliminación
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Cerrar confirmación"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#54685e] hover:bg-[#f1f5f3] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#3b5247] leading-relaxed">
          ¿Estás seguro de que deseas eliminar{' '}
          <strong className="text-[#0f1f18]">{space.name}</strong> del catálogo? Esta acción no se puede deshacer.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-3 p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-xs text-[#991b1b]"
          >
            {error}
          </div>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#3b5247] bg-[#f7f9f8] hover:bg-[#e9f0ec] border border-[#dce4e0] rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#b91c1c] hover:bg-[#991b1b] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            {deleting ? 'Eliminando...' : 'Sí, eliminar espacio'}
          </button>
        </div>
      </div>
    </div>
  );
}
