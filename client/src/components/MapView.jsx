import { useMemo, useState } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, InfoWindowF, DirectionsRenderer } from '@react-google-maps/api';
import { MapPin, Navigation } from 'lucide-react';

const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const SEVERITY_COLOR = { Low: '#34d399', Medium: '#fbbf24', High: '#fb923c', Critical: '#fb7185' };

const darkStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0f1729' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1120' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
  { featureType: 'water', stylers: [{ color: '#0b2030' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1c2742' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

/**
 * Props:
 *   disasters: [{ id, title, latitude, longitude, severity, status }]
 *   volunteers: [{ id, name, latitude, longitude }]
 *   route: { origin:{lat,lng}, destination:{lat,lng} }  (optional, draws directions)
 *   height: css height
 */
export default function MapView({ disasters = [], volunteers = [], route, height = 460, onPick }) {
  // No key → premium static fallback so the UI never looks broken.
  if (!KEY) return <MapFallback disasters={disasters} height={height} />;

  return <LiveMap disasters={disasters} volunteers={volunteers} route={route} height={height} onPick={onPick} />;
}

function LiveMap({ disasters, volunteers, route, height, onPick }) {
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: KEY });
  const [active, setActive] = useState(null);
  const [directions, setDirections] = useState(null);

  const center = useMemo(() => {
    const first = disasters[0] || volunteers[0];
    return first ? { lat: Number(first.latitude), lng: Number(first.longitude) } : { lat: 19.076, lng: 72.8777 };
  }, [disasters, volunteers]);

  if (!isLoaded) return <div className="grid animate-pulse rounded-2xl bg-white/5" style={{ height }} />;

  if (route && !directions && window.google) {
    new window.google.maps.DirectionsService().route(
      { origin: route.origin, destination: route.destination, travelMode: window.google.maps.TravelMode.DRIVING },
      (res, status) => { if (status === 'OK') setDirections(res); }
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10" style={{ height }}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={center}
        zoom={12}
        onClick={(e) => onPick?.({ lat: e.latLng.lat(), lng: e.latLng.lng() })}
        options={{ styles: darkStyle, disableDefaultUI: true, zoomControl: true, gestureHandling: 'greedy' }}
      >
        {disasters.map((d) => (
          <MarkerF
            key={`d-${d.id}`}
            position={{ lat: Number(d.latitude), lng: Number(d.longitude) }}
            onClick={() => setActive(d)}
            icon={pin(SEVERITY_COLOR[d.severity] || '#fbbf24')}
          />
        ))}
        {volunteers.map((v) => (
          <MarkerF
            key={`v-${v.id}`}
            position={{ lat: Number(v.latitude), lng: Number(v.longitude) }}
            icon={pin('#22d3ee', true)}
            onClick={() => setActive({ ...v, _volunteer: true })}
          />
        ))}
        {active && (
          <InfoWindowF
            position={{ lat: Number(active.latitude), lng: Number(active.longitude) }}
            onCloseClick={() => setActive(null)}
          >
            <div style={{ color: '#0b1120', minWidth: 160 }}>
              <strong>{active.title || active.name}</strong>
              <div style={{ fontSize: 12 }}>{active._volunteer ? 'Volunteer' : `${active.severity} · ${active.status}`}</div>
            </div>
          </InfoWindowF>
        )}
        {directions && <DirectionsRenderer directions={directions} options={{ polylineOptions: { strokeColor: '#22d3ee', strokeWeight: 5 } }} />}
      </GoogleMap>
    </div>
  );
}

function pin(color, isDot = false) {
  if (!window.google) return undefined;
  return {
    path: isDot
      ? 'M12 2 a10 10 0 1 0 0.01 0 Z'
      : 'M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z',
    fillColor: color, fillOpacity: 1, strokeColor: '#0b1120', strokeWeight: 1.5,
    scale: isDot ? 1.1 : 1.6, anchor: new window.google.maps.Point(12, isDot ? 12 : 22),
  };
}

// ── Static fallback (no API key) ──────────────────────────────
function MapFallback({ disasters, height }) {
  return (
    <div
      className="bg-dotgrid relative overflow-hidden rounded-2xl border border-white/10 bg-ink-850"
      style={{ height }}
    >
      <div className="pointer-events-none absolute inset-0 bg-aurora opacity-60" />
      <div className="absolute left-4 top-4 chip text-amber-200">
        <Navigation size={13} /> Demo map · add a Google Maps key to go live
      </div>
      <div className="relative h-full w-full">
        {disasters.slice(0, 8).map((d, i) => (
          <div
            key={d.id}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${15 + ((i * 67) % 70)}%`, top: `${25 + ((i * 41) % 55)}%` }}
          >
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-400 ring-2 ring-rose-200/40" />
            </span>
            <span className="mt-1 max-w-[120px] truncate rounded-md bg-ink-900/80 px-2 py-0.5 text-[10px] text-slate-300">
              {d.title}
            </span>
          </div>
        ))}
        <div className="grid h-full place-items-center text-slate-600">
          <MapPin size={40} />
        </div>
      </div>
    </div>
  );
}
