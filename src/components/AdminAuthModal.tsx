import { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { claimAdminPassword, loginAdmin } from '../services/apiClient';

interface AdminAuthModalProps {
  open: boolean;
  authMode: 'env' | 'claimed' | 'unclaimed';
  onClose: () => void;
  onAuthenticated: (token: string) => void;
}

export function AdminAuthModal({
  open,
  authMode,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setPassword('');
      setConfirmPassword('');
      setError(null);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const isClaimFlow = authMode === 'unclaimed';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (isClaimFlow) {
      if (password.trim().length < 6) {
        setError('Define una clave de al menos 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas ingresadas no coinciden.');
        return;
      }
    } else if (!password) {
      setError('Ingresa la clave administrativa.');
      return;
    }

    setSubmitting(true);
    try {
      const result = isClaimFlow
        ? await claimAdminPassword(password)
        : await loginAdmin(password);
      onAuthenticated(result.token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo completar la autenticación.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f1f18]/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div className="bg-white border border-[#dce4e0] rounded-xl w-full max-w-md shadow-xl p-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#eef2f0]">
          <div className="flex items-center gap-2 text-[#0f1f18]">
            <Lock className="w-4 h-4 text-[#156144]" aria-hidden="true" />
            <h2 id="admin-auth-title" className="text-base font-bold">
              {isClaimFlow
                ? 'Configurar clave administrativa inicial'
                : 'Acceso administrativo'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar diálogo de acceso"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#54685e] hover:bg-[#f1f5f3] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-xs text-[#4a5d54] leading-relaxed">
          {isClaimFlow
            ? 'Aún no se ha definido ADMIN_ACCESS_KEY en el entorno. Crea una contraseña administrativa inicial en el servidor para habilitar la creación, edición y eliminación de espacios.'
            : 'Ingresa la clave administrativa del servidor para crear, modificar o eliminar espacios recreativos.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-xs text-[#991b1b]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#3b5247] mb-1"
            >
              {isClaimFlow ? 'Nueva contraseña administrativa' : 'Clave administrativa'}
            </label>
            <input
              id="admin-password"
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isClaimFlow ? 'Mínimo 6 caracteres' : 'Ingresa tu clave'}
              className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
            />
          </div>

          {isClaimFlow && (
            <div>
              <label
                htmlFor="admin-password-confirm"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Confirmar contraseña
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la contraseña"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[#3b5247] bg-[#f7f9f8] hover:bg-[#e9f0ec] border border-[#dce4e0] rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#156144] hover:bg-[#114e36] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              {submitting
                ? 'Validando...'
                : isClaimFlow
                ? 'Guardar y acceder'
                : 'Iniciar sesión'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
