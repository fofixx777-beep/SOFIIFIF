import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { RecreationalSpace } from '../types/greenair';

interface OpenStreetMapFallbackProps {
  spaces: RecreationalSpace[];
  selectedSpace: RecreationalSpace | null;
  onSelectSpace: (space: RecreationalSpace) => void;
}

const DEFAULT_CENTER: [number, number] = [-25.268, -57.58];

function buildPopupElement(space: RecreationalSpace): HTMLElement {
  const container = document.createElement('div');
  container.className = 'p-0.5 text-[#0f1f18] min-w-[180px] max-w-[240px]';

  const title = document.createElement('p');
  title.className = 'text-sm font-bold leading-snug m-0';
  title.textContent = space.name;
  container.appendChild(title);

  const address = document.createElement('p');
  address.className = 'text-xs text-[#4a5d54] mt-1 mb-0';
  address.textContent = space.address;
  container.appendChild(address);

  const schedule = document.createElement('p');
  schedule.className = 'text-xs text-[#3b5247] mt-1 mb-0';
  schedule.textContent = space.schedule;
  container.appendChild(schedule);

  if (space.hasAccessibleTrails) {
    const accessible = document.createElement('p');
    accessible.className = 'text-xs font-semibold text-[#156144] mt-1.5 mb-0';
    accessible.textContent = 'Senderos accesibles';
    container.appendChild(accessible);
  }

  return container;
}

export function OpenStreetMapFallback({
  spaces,
  selectedSpace,
  onSelectSpace,
}: OpenStreetMapFallbackProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectSpace);
  const lastSelectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectSpace;
  }, [onSelectSpace]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) {
      return;
    }

    const map = L.map(el, {
      center: DEFAULT_CENTER,
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) {
      return;
    }

    layerGroup.clearLayers();
    let selectedMarker: L.CircleMarker | null = null;

    for (const space of spaces) {
      const isSelected = selectedSpace?.id === space.id;
      const marker = L.circleMarker([space.latitude, space.longitude], {
        radius: isSelected ? 10 : 8,
        fillColor: isSelected
          ? '#0f1f18'
          : space.hasAccessibleTrails
          ? '#156144'
          : '#4a6b5b',
        color: isSelected ? '#ffffff' : '#0f1f18',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.95,
      });

      marker.bindTooltip(space.name, { direction: 'top', offset: [0, -6] });
      marker.bindPopup(buildPopupElement(space), { maxWidth: 260 });

      marker.on('click', () => {
        onSelectRef.current(space);
      });

      marker.addTo(layerGroup);

      if (isSelected) {
        selectedMarker = marker;
        marker.bringToFront();
      }
    }

    if (selectedSpace) {
      map.panTo([selectedSpace.latitude, selectedSpace.longitude], {
        animate: true,
      });
      if (map.getZoom() < 13) {
        map.setZoom(13);
      }
      if (selectedMarker && lastSelectedIdRef.current !== selectedSpace.id) {
        selectedMarker.openPopup();
      }
      lastSelectedIdRef.current = selectedSpace.id;
      return;
    }

    lastSelectedIdRef.current = null;
    if (spaces.length > 0) {
      const bounds = L.latLngBounds(
        spaces.map((s) => [s.latitude, s.longitude] as [number, number])
      );
      map.fitBounds(bounds, { padding: [44, 44] });
    }
  }, [spaces, selectedSpace]);

  return (
    <div className="relative isolate h-[340px] sm:h-[400px] lg:h-[430px] w-full bg-[#edf2ef]">
      <div
        ref={containerRef}
        aria-label="Mapa interactivo de OpenStreetMap"
        className="h-full w-full"
      />
    </div>
  );
}
