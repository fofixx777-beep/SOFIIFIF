import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AirQualityPanel } from './components/AirQualityPanel';
import { AssistantPanel } from './components/AssistantPanel';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { ParkMap } from './components/ParkMap';
import { SpaceDetailPanel } from './components/SpaceDetailPanel';
import { SpaceFormModal } from './components/SpaceFormModal';
import { SpaceList } from './components/SpaceList';
import {
  createSpaceApi,
  deleteSpaceApi,
  fetchAirQualityApi,
  fetchAuthStatus,
  fetchPublicConfig,
  fetchSpaces,
  updateSpaceApi,
} from './services/apiClient';
import type {
  AirQualityReading,
  RecreationalSpace,
  RecreationalSpaceInput,
  SpaceFilters,
} from './types/greenair';
import {
  extractUniqueAccessibilityFeatures,
  extractUniqueActivities,
  filterSpaces,
} from './utils/spacesLogic';

const DEFAULT_FILTERS: SpaceFilters = {
  query: '',
  activity: 'todas',
  accessibilityFeature: 'todas',
  onlyAccessibleTrails: false,
};

type PendingAdminAction =
  | { type: 'create' }
  | { type: 'edit'; space: RecreationalSpace }
  | { type: 'delete'; space: RecreationalSpace }
  | null;

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim()
  );

  const [spaces, setSpaces] = useState<RecreationalSpace[]>([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [spacesError, setSpacesError] = useState<string | null>(null);
  const [filters, setFilters] = useState<SpaceFilters>(DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [airQuality, setAirQuality] = useState<AirQualityReading | null>(null);
  const [airLoading, setAirLoading] = useState(false);
  const [airError, setAirError] = useState<string | null>(null);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'env' | 'claimed' | 'unclaimed'>(
    'claimed'
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAdminAction>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSpace, setEditingSpace] = useState<RecreationalSpace | null>(
    null
  );
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deletingSpace, setDeletingSpace] =
    useState<RecreationalSpace | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    if (!feedbackBanner) {
      return;
    }
    const timer = window.setTimeout(() => setFeedbackBanner(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedbackBanner]);

  const loadInitialData = useCallback(async () => {
    setSpacesLoading(true);
    setSpacesError(null);
    try {
      const [configRes, authRes, spacesRes] = await Promise.all([
        fetchPublicConfig().catch(() => ({ googleMapsApiKey: '' })),
        fetchAuthStatus(null).catch(() => ({
          mode: 'claimed' as const,
          authenticated: false,
          storageBackend: 'local' as const,
        })),
        fetchSpaces(),
      ]);

      if (!mapsApiKey && configRes.googleMapsApiKey) {
        setMapsApiKey(configRes.googleMapsApiKey);
      }
      setAuthMode(authRes.mode);
      setSpaces(spacesRes);
      if (spacesRes.length > 0) {
        setSelectedId((prev) =>
          prev && spacesRes.some((s) => s.id === prev) ? prev : spacesRes[0].id
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setSpacesError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar el catálogo de espacios.'
      );
    } finally {
      setSpacesLoading(false);
    }
  }, [mapsApiKey]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const filteredSpaces = useMemo(
    () => filterSpaces(spaces, filters),
    [spaces, filters]
  );

  const activities = useMemo(() => extractUniqueActivities(spaces), [spaces]);
  const accessibilityFeatures = useMemo(
    () => extractUniqueAccessibilityFeatures(spaces),
    [spaces]
  );

  const selectedSpace = useMemo(() => {
    if (filteredSpaces.length === 0) {
      return spaces.find((s) => s.id === selectedId) || null;
    }
    return (
      filteredSpaces.find((s) => s.id === selectedId) || filteredSpaces[0]
    );
  }, [filteredSpaces, spaces, selectedId]);

  const loadAirQuality = useCallback(async (space: RecreationalSpace | null) => {
    if (!space) {
      setAirQuality(null);
      setAirError(null);
      return;
    }
    setAirLoading(true);
    setAirError(null);
    try {
      const reading = await fetchAirQualityApi(space.latitude, space.longitude);
      setAirQuality(reading);
    } catch (err) {
      setAirQuality(null);
      setAirError(
        err instanceof Error
          ? err.message
          : 'Error de red consultando calidad del aire.'
      );
    } finally {
      setAirLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAirQuality(selectedSpace);
  }, [
    selectedSpace?.id,
    selectedSpace?.latitude,
    selectedSpace?.longitude,
    loadAirQuality,
  ]);

  function handleSelectSpace(space: RecreationalSpace) {
    setSelectedId(space.id);
  }

  function handleRequestNewSpace() {
    if (!adminToken) {
      setPendingAction({ type: 'create' });
      setAuthModalOpen(true);
      return;
    }
    setEditingSpace(null);
    setFormError(null);
    setFormOpen(true);
  }

  function handleRequestEditSpace(space: RecreationalSpace) {
    if (!adminToken) {
      setPendingAction({ type: 'edit', space });
      setAuthModalOpen(true);
      return;
    }
    setEditingSpace(space);
    setFormError(null);
    setFormOpen(true);
  }

  function handleRequestDeleteSpace(space: RecreationalSpace) {
    if (!adminToken) {
      setPendingAction({ type: 'delete', space });
      setAuthModalOpen(true);
      return;
    }
    setDeletingSpace(space);
    setDeleteError(null);
  }

  async function handleAuthenticated(token: string) {
    setAdminToken(token);
    setAuthModalOpen(false);
    const status = await fetchAuthStatus(token).catch(() => null);
    if (status) {
      setAuthMode(status.mode);
    }

    const action = pendingAction;
    setPendingAction(null);
    if (!action) {
      setFeedbackBanner('Sesión administrativa habilitada.');
      return;
    }
    if (action.type === 'create') {
      setEditingSpace(null);
      setFormError(null);
      setFormOpen(true);
    } else if (action.type === 'edit') {
      setEditingSpace(action.space);
      setFormError(null);
      setFormOpen(true);
    } else if (action.type === 'delete') {
      setDeletingSpace(action.space);
      setDeleteError(null);
    }
  }

  function handleLogoutAdmin() {
    setAdminToken(null);
    setFeedbackBanner('Sesión administrativa cerrada.');
  }

  async function handleSaveSpace(input: RecreationalSpaceInput) {
    if (!adminToken) {
      setFormError('Sesión administrativa expirada. Inicia sesión nuevamente.');
      return;
    }
    setFormSaving(true);
    setFormError(null);
    try {
      if (editingSpace) {
        const updated = await updateSpaceApi(editingSpace.id, input, adminToken);
        setSpaces((prev) =>
          prev
            .map((item) => (item.id === updated.id ? updated : item))
            .sort((a, b) => a.name.localeCompare(b.name, 'es'))
        );
        setSelectedId(updated.id);
        setFeedbackBanner(`Espacio "${updated.name}" actualizado correctamente.`);
      } else {
        const created = await createSpaceApi(input, adminToken);
        setSpaces((prev) =>
          [...prev, created].sort((a, b) => a.name.localeCompare(b.name, 'es'))
        );
        setSelectedId(created.id);
        setFeedbackBanner(`Espacio "${created.name}" registrado en el catálogo.`);
      }
      setFormOpen(false);
      setEditingSpace(null);
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 401) {
        setAdminToken(null);
        setFormOpen(false);
        setAuthModalOpen(true);
      }
      setFormError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error guardando el espacio.'
      );
    } finally {
      setFormSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingSpace || !adminToken) {
      return;
    }
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const target = deletingSpace;
      await deleteSpaceApi(target.id, adminToken);
      const remaining = spaces.filter((item) => item.id !== target.id);
      setSpaces(remaining);
      if (selectedId === target.id) {
        setSelectedId(remaining[0]?.id || null);
      }
      setDeletingSpace(null);
      setFeedbackBanner(`Espacio "${target.name}" eliminado del catálogo.`);
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 401) {
        setAdminToken(null);
        setDeletingSpace(null);
        setAuthModalOpen(true);
      }
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar el espacio seleccionado.'
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  function handleNavigateSection(
    section: 'catalogo' | 'mapa' | 'aire' | 'asistente'
  ) {
    const idMap: Record<typeof section, string> = {
      catalogo: 'catalogo',
      mapa: 'mapa',
      aire: 'calidad-aire',
      asistente: 'asistente-ia',
    };
    const el = document.getElementById(idMap[section]);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f7f9f8] text-[#0f1f18]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        isAdmin={Boolean(adminToken)}
        onOpenNewSpace={handleRequestNewSpace}
        onOpenAdminAuth={() => {
          setPendingAction(null);
          setAuthModalOpen(true);
        }}
        onLogoutAdmin={handleLogoutAdmin}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0f1f18] max-w-2xl">
              Parques urbanos, accesibilidad y calidad del aire en tiempo real
            </h1>
            <p className="mt-1.5 text-sm text-[#4a5d54] max-w-2xl">
              Explora espacios recreativos de Asunción y Gran Asunción, filtra por senderos accesibles o actividades, consulta mediciones ambientales reales y pregunta al asistente con Gemini.
            </p>
          </div>
          <nav
            aria-label="Accesos rápidos móviles"
            className="flex md:hidden flex-wrap items-center gap-1.5 text-xs font-medium text-[#284035]"
          >
            <a
              href="#catalogo"
              className="px-2.5 py-2 bg-white border border-[#dce4e0] rounded-lg whitespace-nowrap shrink-0"
            >
              Catálogo
            </a>
            <a
              href="#mapa"
              className="px-2.5 py-2 bg-white border border-[#dce4e0] rounded-lg whitespace-nowrap shrink-0"
            >
              Mapa
            </a>
            <a
              href="#calidad-aire"
              className="px-2.5 py-2 bg-white border border-[#dce4e0] rounded-lg whitespace-nowrap shrink-0"
            >
              Calidad del Aire
            </a>
            <a
              href="#asistente-ia"
              className="px-2.5 py-2 bg-white border border-[#dce4e0] rounded-lg whitespace-nowrap shrink-0"
            >
              Asistente IA
            </a>
          </nav>
        </section>

        {feedbackBanner && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-[#eef6f2] border border-[#c5dfd2] text-[#156144] flex items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-medium">{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Cerrar notificación"
              className="p-1 hover:bg-[#dceee5] rounded cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {spacesError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-sm text-[#991b1b] flex items-center justify-between gap-3"
          >
            <span>{spacesError}</span>
            <button
              type="button"
              onClick={loadInitialData}
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#fca5a5] rounded-lg cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        )}

        <FilterBar
          filters={filters}
          activities={activities}
          accessibilityFeatures={accessibilityFeatures}
          totalCount={spaces.length}
          filteredCount={filteredSpaces.length}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            <SpaceList
              spaces={filteredSpaces}
              selectedId={selectedSpace?.id || null}
              loading={spacesLoading}
              onSelect={handleSelectSpace}
              onEdit={handleRequestEditSpace}
              onDelete={handleRequestDeleteSpace}
              onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            />

            <AssistantPanel
              selectedSpace={selectedSpace}
              airQuality={airQuality}
            />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <ParkMap
              apiKey={mapsApiKey}
              forceFallback={mapsQuotaExceeded}
              spaces={filteredSpaces}
              selectedSpace={selectedSpace}
              onSelectSpace={handleSelectSpace}
            />

            <AirQualityPanel
              space={selectedSpace}
              reading={airQuality}
              loading={airLoading}
              error={airError}
              onRetry={() => loadAirQuality(selectedSpace)}
            />

            <SpaceDetailPanel
              space={selectedSpace}
              onEdit={handleRequestEditSpace}
              onDelete={handleRequestDeleteSpace}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#e2e8e5] bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#54685e]">
          <span>GreenAir AI · Catálogo urbano y monitoreo ambiental</span>
          <span>
            Datos ambientales en vivo vía Open-Meteo Air Quality / WAQI · Mapas vía Google Maps Platform / OpenStreetMap
          </span>
        </div>
      </footer>

      <AdminAuthModal
        open={authModalOpen}
        authMode={authMode}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingAction(null);
        }}
        onAuthenticated={handleAuthenticated}
      />

      <SpaceFormModal
        open={formOpen}
        initialSpace={editingSpace}
        saving={formSaving}
        serverError={formError}
        onClose={() => {
          if (!formSaving) {
            setFormOpen(false);
            setEditingSpace(null);
          }
        }}
        onSubmit={handleSaveSpace}
      />

      <DeleteConfirmModal
        space={deletingSpace}
        deleting={deleteLoading}
        error={deleteError}
        onCancel={() => {
          if (!deleteLoading) {
            setDeletingSpace(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
