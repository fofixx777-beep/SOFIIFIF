import { useCallback, useEffect, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMapView,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Accessibility, MapPin } from 'lucide-react';
import type { RecreationalSpace } from '../types/greenair';

type AdvancedMarkerInstance = NonNullable<
  ReturnType<typeof useAdvancedMarkerRef>[1]
>;

interface ParkMapProps {
  apiKey: string;
  spaces: RecreationalSpace[];
  selectedSpace: RecreationalSpace | null;
  onSelectSpace: (space: RecreationalSpace) => void;
}

const DEFAULT_CENTER = { lat: -25.268, lng: -57.58 };

function MapViewportSync({
  selectedSpace,
  spaces,
}: {
  selectedSpace: RecreationalSpace | null;
  spaces: RecreationalSpace[];
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  useEffect(() => {
    if (!map) {
      return;
    }
    if (selectedSpace) {
      map.panTo({
        lat: selectedSpace.latitude,
        lng: selectedSpace.longitude,
      });
      const currentZoom = map.getZoom();
      if (typeof currentZoom === 'number' && currentZoom < 13) {
        map.setZoom(13);
      }
      return;
    }

    if (spaces.length > 0 && coreLib?.LatLngBounds) {
      const bounds = new coreLib.LatLngBounds();
      for (const s of spaces) {
        bounds.extend({ lat: s.latitude, lng: s.longitude });
      }
      map.fitBounds(bounds, 48);
    }
  }, [map, coreLib, selectedSpace, spaces]);

  return null;
}

function ParkAdvancedMarker({
  space,
  isSelected,
  zIndex,
  onSelect,
}: {
  space: RecreationalSpace;
  isSelected: boolean;
  zIndex: number;
  onSelect: (
    space: RecreationalSpace,
    marker: AdvancedMarkerInstance
  ) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const handleClick = useCallback(() => {
    if (marker) {
      onSelect(space, marker);
    }
  }, [marker, onSelect, space]);

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: space.latitude, lng: space.longitude }}
      title={space.name}
      zIndex={zIndex}
      onClick={handleClick}
    >
      <Pin
        background={
          isSelected
            ? '#0f1f18'
            : space.hasAccessibleTrails
            ? '#156144'
            : '#4a6b5b'
        }
        borderColor={isSelected ? '#ffffff' : '#0f1f18'}
        glyphColor="#ffffff"
        scale={isSelected ? 1.25 : 1}
      />
    </AdvancedMarker>
  );
}

function InteractiveMapCanvas({
  spaces,
  selectedSpace,
  onSelectSpace,
}: {
  spaces: RecreationalSpace[];
  selectedSpace: RecreationalSpace | null;
  onSelectSpace: (space: RecreationalSpace) => void;
}) {
  const status = useApiLoadingStatus();
  const [anchorMarker, setAnchorMarker] =
    useState<AdvancedMarkerInstance | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  const handleMarkerSelect = useCallback(
    (space: RecreationalSpace, marker: AdvancedMarkerInstance) => {
      onSelectSpace(space);
      setAnchorMarker(marker);
      setInfoOpen(true);
    },
    [onSelectSpace]
  );

  useEffect(() => {
    if (!selectedSpace) {
      setInfoOpen(false);
      setAnchorMarker(null);
    }
  }, [selectedSpace]);

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="h-[340px] sm:h-[400px] lg:h-[430px] w-full flex flex-col items-center justify-center bg-[#f1f5f3] p-6 text-center">
        <MapPin className="w-7 h-7 text-[#54685e] mb-2" aria-hidden="true" />
        <p className="text-sm font-semibold text-[#0f1f18]">
          No se pudo inicializar Google Maps
        </p>
        <p className="text-xs text-[#54685e] mt-1 max-w-md">
          Verifica que la clave de Google Maps Platform esté habilitada para Maps JavaScript API y autorizada para este dominio.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[340px] sm:h-[400px] lg:h-[430px] w-full">
      <GoogleMapView
        mapId="DEMO_MAP_ID"
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={12}
        gestureHandling="greedy"
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <MapViewportSync selectedSpace={selectedSpace} spaces={spaces} />

        {spaces.map((space, idx) => {
          const isSelected = selectedSpace?.id === space.id;
          return (
            <ParkAdvancedMarker
              key={space.id}
              space={space}
              isSelected={isSelected}
              zIndex={isSelected ? 1000 : idx + 1}
              onSelect={handleMarkerSelect}
            />
          );
        })}

        {infoOpen && selectedSpace && anchorMarker && (
          <InfoWindow
            anchor={anchorMarker}
            maxWidth={260}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-[#0f1f18]">
              <p className="text-sm font-bold leading-snug">
                {selectedSpace.name}
              </p>
              <p className="text-xs text-[#4a5d54] mt-1">
                {selectedSpace.address}
              </p>
              <p className="text-xs text-[#3b5247] mt-1">
                {selectedSpace.schedule}
              </p>
              {selectedSpace.hasAccessibleTrails && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#156144]">
                  <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Senderos accesibles</span>
                </p>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMapView>
    </div>
  );
}

export function ParkMap({
  apiKey,
  spaces,
  selectedSpace,
  onSelectSpace,
}: ParkMapProps) {
  return (
    <section
      id="mapa"
      aria-label="Mapa interactivo de espacios recreativos"
      className="scroll-mt-20 bg-white border border-[#e2e8e5] rounded-xl overflow-hidden"
    >
      <div className="px-4 py-3 bg-[#fbfdfc] border-b border-[#e2e8e5] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-[#0f1f18]">
            Mapa interactivo
          </h2>
          <span className="text-xs text-[#54685e]">
            {selectedSpace
              ? `Seleccionado: ${selectedSpace.name}`
              : 'Haz clic en un marcador para ver detalles y aire'}
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#54685e]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full bg-[#156144] inline-block"
              aria-hidden="true"
            />
            <span>Sendero accesible</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full bg-[#4a6b5b] inline-block"
              aria-hidden="true"
            />
            <span>Estándar</span>
          </span>
        </div>
      </div>

      {apiKey ? (
        <APIProvider
          apiKey={apiKey}
          libraries={['marker']}
          language="es"
          region="PY"
        >
          <InteractiveMapCanvas
            spaces={spaces}
            selectedSpace={selectedSpace}
            onSelectSpace={onSelectSpace}
          />
        </APIProvider>
      ) : (
        <div className="h-[340px] sm:h-[400px] lg:h-[430px] w-full flex flex-col items-center justify-center bg-[#f1f5f3] p-6 text-center">
          <MapPin className="w-7 h-7 text-[#54685e] mb-2" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#0f1f18]">
            Clave de Google Maps pendiente de configuración
          </p>
          <p className="text-xs text-[#54685e] mt-1 max-w-md">
            Configura la variable <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code> para renderizar los marcadores interactivos en Google Maps.
          </p>
        </div>
      )}
    </section>
  );
}
