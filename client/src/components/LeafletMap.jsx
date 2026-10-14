import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix missing Leaflet default icon in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Component to handle user click on map
function LocationPickerEvents({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

// Center updater helper
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || 14);
    }
  }, [center, zoom, map]);
  return null;
}

export default function LeafletMap({
  center = [28.6139, 77.2090],
  zoom = 13,
  markers = [],
  selectedPosition = null,
  onLocationSelect = null,
  height = '400px',
  className = '',
}) {
  const mapCenter = selectedPosition || (center[0] ? center : [28.6139, 77.2090]);

  return (
    <div style={{ height }} className={`w-full rounded-xl overflow-hidden shadow-inner border border-slate-200 relative ${className}`}>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <ChangeView center={mapCenter} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Click to pick location */}
        {onLocationSelect && <LocationPickerEvents onLocationSelect={onLocationSelect} />}

        {/* Selected position draggable/static pin in reporting flow */}
        {selectedPosition && (
          <Marker position={selectedPosition}>
            <Popup>
              <div className="text-xs">
                <strong>Selected Incident Location</strong>
                <br />
                Lat: {selectedPosition[0].toFixed(5)}, Lng: {selectedPosition[1].toFixed(5)}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Array of markers for map overviews / hotspots */}
        {markers.map((m, idx) => {
          if (!m.lat || !m.lng) return null;
          return (
            <Marker key={m.id || idx} position={[m.lat, m.lng]}>
              <Popup>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-900">{m.title || 'Civic Issue'}</div>
                  <div className="text-slate-600">Category: <span className="font-semibold">{m.category}</span></div>
                  {m.severity && (
                    <div>Severity: <span className="font-semibold text-amber-700">{m.severity}</span></div>
                  )}
                  {m.status && (
                    <div>Status: <span className="font-semibold text-civic-700">{m.status}</span></div>
                  )}
                  {m.link && (
                    <a
                      href={m.link}
                      className="inline-block mt-1 text-civic-600 font-bold hover:underline"
                    >
                      View Complaint &rarr;
                    </a>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
