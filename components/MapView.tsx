'use client';

import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L, { type LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Company } from '@/lib/types';
import { useEffect } from 'react';

const jinjaCenter: LatLngExpression = [0.4244, 33.2042];

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function RecenterMap({ selected }: { selected: Company | null }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.latitude, selected.longitude], 15, { duration: 0.8 });
    }
  }, [map, selected]);

  return null;
}

type Props = {
  companies: Company[];
  selected: Company | null;
};

export default function MapView({ companies, selected }: Props) {
  return (
    <div className="h-full w-full">
      <MapContainer center={jinjaCenter} zoom={13} className="h-full w-full rounded-2xl shadow-soft">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap selected={selected} />
        {companies.map((company) => (
          <Marker
            key={company.id}
            position={[company.latitude, company.longitude]}
            icon={markerIcon}
          >
            <Popup>
              <div className="space-y-1">
                <p className="font-semibold">{company.name}</p>
                <p className="text-xs text-slate-600">{company.category}</p>
                {company.address ? <p className="text-xs">{company.address}</p> : null}
                {company.phone ? <p className="text-xs">{company.phone}</p> : null}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
