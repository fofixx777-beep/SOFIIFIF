import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  RecreationalSpace,
  RecreationalSpaceInput,
} from '../types/greenair';
import {
  parseCommaSeparatedList,
  validateSpaceInput,
} from '../utils/spacesLogic';

interface SpaceFormModalProps {
  open: boolean;
  initialSpace: RecreationalSpace | null;
  saving: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (input: RecreationalSpaceInput) => Promise<void>;
}

export function SpaceFormModal({
  open,
  initialSpace,
  saving,
  serverError,
  onClose,
  onSubmit,
}: SpaceFormModalProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [contact, setContact] = useState('');
  const [latitude, setLatitude] = useState('-25.2636');
  const [longitude, setLongitude] = useState('-57.5300');
  const [schedule, setSchedule] = useState('06:00 - 21:00');
  const [activitiesRaw, setActivitiesRaw] = useState('');
  const [hasAccessibleTrails, setHasAccessibleTrails] = useState(true);
  const [accessibilityRaw, setAccessibilityRaw] = useState('');
  const [servicesRaw, setServicesRaw] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) {
      return;
    }
    if (initialSpace) {
      setName(initialSpace.name);
      setAddress(initialSpace.address);
      setContact(initialSpace.contact);
      setLatitude(String(initialSpace.latitude));
      setLongitude(String(initialSpace.longitude));
      setSchedule(initialSpace.schedule);
      setActivitiesRaw(initialSpace.activities.join(', '));
      setHasAccessibleTrails(initialSpace.hasAccessibleTrails);
      setAccessibilityRaw(initialSpace.accessibility.join(', '));
      setServicesRaw(initialSpace.services.join(', '));
      setDescription(initialSpace.description);
    } else {
      setName('');
      setAddress('');
      setContact('');
      setLatitude('');
      setLongitude('');
      setSchedule('');
      setActivitiesRaw('');
      setHasAccessibleTrails(false);
      setAccessibilityRaw('');
      setServicesRaw('');
      setDescription('');
    }
    setFieldErrors({});
  }, [open, initialSpace]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedAccessibility = parseCommaSeparatedList(accessibilityRaw);
    const input: RecreationalSpaceInput = {
      name: name.trim(),
      address: address.trim(),
      contact: contact.trim(),
      latitude: latitude.trim() === '' ? Number.NaN : Number(latitude),
      longitude: longitude.trim() === '' ? Number.NaN : Number(longitude),
      activities: parseCommaSeparatedList(activitiesRaw),
      schedule: schedule.trim(),
      accessibility: hasAccessibleTrails
        ? Array.from(new Set(['Senderos accesibles', ...parsedAccessibility]))
        : parsedAccessibility,
      hasAccessibleTrails,
      services: parseCommaSeparatedList(servicesRaw),
      description: description.trim(),
    };

    const validation = validateSpaceInput(input);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    await onSubmit(input);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f1f18]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="space-form-title"
    >
      <div className="bg-white border border-[#dce4e0] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="px-5 py-4 border-b border-[#eef2f0] flex items-center justify-between sticky top-0 bg-white z-10">
          <h2
            id="space-form-title"
            className="text-base font-bold text-[#0f1f18]"
          >
            {initialSpace
              ? `Editar: ${initialSpace.name}`
              : 'Registrar nuevo espacio recreativo'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar formulario"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#54685e] hover:text-[#0f1f18] hover:bg-[#f1f5f3] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
          {serverError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-xs text-[#991b1b]"
            >
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="space-name"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Nombre del parque o plaza *
              </label>
              <input
                id="space-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Parque Caballero"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-[#b91c1c]">{fieldErrors.name}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="space-address"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Dirección *
              </label>
              <input
                id="space-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej. Av. Artigas y Perú, Asunción"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
              {fieldErrors.address && (
                <p className="mt-1 text-xs text-[#b91c1c]">
                  {fieldErrors.address}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="space-contact"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Contacto
              </label>
              <input
                id="space-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Ej. +595 21 000 000"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="space-schedule"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Horarios *
              </label>
              <input
                id="space-schedule"
                type="text"
                required
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Ej. 06:00 - 21:00 (Lunes a Domingo)"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
              {fieldErrors.schedule && (
                <p className="mt-1 text-xs text-[#b91c1c]">
                  {fieldErrors.schedule}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="space-lat"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Latitud *
              </label>
              <input
                id="space-lat"
                type="number"
                step="any"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="-25.2768"
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
              {fieldErrors.latitude && (
                <p className="mt-1 text-xs text-[#b91c1c]">
                  {fieldErrors.latitude}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="space-lng"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Longitud *
              </label>
              <input
                id="space-lng"
                type="number"
                step="any"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="-57.6285"
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
              {fieldErrors.longitude && (
                <p className="mt-1 text-xs text-[#b91c1c]">
                  {fieldErrors.longitude}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="space-activities"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Actividades (separadas por coma) *
              </label>
              <input
                id="space-activities"
                type="text"
                required
                value={activitiesRaw}
                onChange={(e) => setActivitiesRaw(e.target.value)}
                placeholder="Ej. Caminata, Ciclismo, Picnic"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
              {fieldErrors.activities && (
                <p className="mt-1 text-xs text-[#b91c1c]">
                  {fieldErrors.activities}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0f1f18] cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasAccessibleTrails}
                  onChange={(e) => setHasAccessibleTrails(e.target.checked)}
                  className="w-4 h-4 accent-[#156144] rounded"
                />
                <span>Cuenta con senderos accesibles</span>
              </label>
            </div>

            <div>
              <label
                htmlFor="space-accessibility"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Atributos de accesibilidad (separados por coma)
              </label>
              <input
                id="space-accessibility"
                type="text"
                value={accessibilityRaw}
                onChange={(e) => setAccessibilityRaw(e.target.value)}
                placeholder="Ej. Rampas de acceso, Baños adaptados"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="space-services"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Servicios (separados por coma)
              </label>
              <input
                id="space-services"
                type="text"
                value={servicesRaw}
                onChange={(e) => setServicesRaw(e.target.value)}
                placeholder="Ej. Bebederos, Sanitarios, Estacionamiento"
                className="w-full h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="space-description"
                className="block text-xs font-medium text-[#3b5247] mb-1"
              >
                Descripción breve
              </label>
              <textarea
                id="space-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Características principales del espacio recreativo..."
                className="w-full p-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg focus:outline-none focus:border-[#156144] focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#eef2f0] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[#3b5247] bg-[#f7f9f8] hover:bg-[#e9f0ec] border border-[#dce4e0] rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#156144] hover:bg-[#114e36] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : initialSpace
                ? 'Guardar cambios'
                : 'Crear espacio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
