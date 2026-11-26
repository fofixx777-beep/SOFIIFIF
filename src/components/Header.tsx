import { Lock, Plus, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  isAdmin: boolean;
  onOpenNewSpace: () => void;
  onOpenAdminAuth: () => void;
  onLogoutAdmin: () => void;
  onNavigateSection: (section: 'catalogo' | 'mapa' | 'aire' | 'asistente') => void;
}

export function Header({
  isAdmin,
  onOpenNewSpace,
  onOpenAdminAuth,
  onLogoutAdmin,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e2e8e5]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="text-base sm:text-lg font-bold tracking-tight text-[#0f1f18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#156144]"
        >
          GreenAir AI
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4a5d54]"
        >
          <a
            href="#catalogo"
            onClick={() => onNavigateSection('catalogo')}
            className="hover:text-[#0f1f18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Catálogo
          </a>
          <a
            href="#mapa"
            onClick={() => onNavigateSection('mapa')}
            className="hover:text-[#0f1f18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Mapa
          </a>
          <a
            href="#calidad-aire"
            onClick={() => onNavigateSection('aire')}
            className="hover:text-[#0f1f18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Calidad del Aire
          </a>
          <a
            href="#asistente-ia"
            onClick={() => onNavigateSection('asistente')}
            className="hover:text-[#0f1f18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Asistente IA
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin ? (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={onLogoutAdmin}
                aria-label="Cerrar sesión administrativa"
                title="Cerrar sesión administrativa"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#3b5247] hover:text-[#0f1f18] border border-[#dce4e0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#156144]" aria-hidden="true" />
                <span className="hidden sm:inline">Salir Admin</span>
              </button>
              <button
                type="button"
                onClick={onOpenNewSpace}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#156144] hover:bg-[#114e36] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#156144]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Nuevo espacio</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminAuth}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#156144] hover:bg-[#114e36] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#156144]"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Acceso Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
