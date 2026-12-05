import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import styled from 'styled-components';

const Frame = styled.div`
  height: ${(p) => p.$height};
  border-radius: ${(p) => p.theme.radius};
  overflow: hidden;
  isolation: isolate; /* keeps Leaflet's internal z-indexes below the sticky header */
  border: 1px solid ${(p) => p.theme.colors.border};
  box-shadow: ${(p) => p.theme.shadow};

  .leaflet-container { height: 100%; width: 100%; }
`;

// A plain div instead of Leaflet's default image marker (those images break under bundlers)
const pin = L.divIcon({
  className: 'cr-pin',
  html: '<span></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -14],
});

function FitToPins({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 5);
    } else {
      map.fitBounds(points, { padding: [48, 48], maxZoom: 6 });
    }
  }, [map, points]);
  return null;
}

// Interactive dark map with one pulsing pin per country that has coordinates.
// Load it with next/dynamic and ssr: false, because Leaflet needs the browser.
export default function WorldMap({ countries, height = '440px' }) {
  const located = useMemo(
    () => countries.filter((c) => c.latitude != null && c.longitude != null),
    [countries]
  );
  const points = useMemo(() => located.map((c) => [c.latitude, c.longitude]), [located]);

  return (
    <Frame $height={height}>
      <MapContainer center={[15, 20]} zoom={2} scrollWheelZoom={false} worldCopyJump>
        <TileLayer
          className="cr-tiles"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />
        <FitToPins points={points} />
        {located.map((c) => (
          <Marker key={c.id} position={[c.latitude, c.longitude]} icon={pin}>
            <Popup>
              <strong>{c.name}</strong>
              <br />
              <Link href={`/country/${c.id}`} className="cr-popup-link">
                Read the stories →
              </Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Frame>
  );
}
