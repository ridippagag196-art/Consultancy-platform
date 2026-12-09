"use client";

import { CircleMarker, MapContainer, Polygon, Polyline, TileLayer, Tooltip, useMapEvents } from "react-leaflet";
import { GEO, LAYERS, MAP_CENTER, type LayerId } from "@/lib/data";

const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const colorOf = (id: LayerId) => LAYERS.find((l) => l.id === id)!.color;

function ClickToPin({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export function PinMap({
  pin,
  onPick,
}: {
  pin: [number, number];
  onPick: (lat: number, lng: number) => void;
}) {
  return (
    <MapContainer center={pin} zoom={13} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <ClickToPin onPick={onPick} />
      <CircleMarker center={pin} radius={9} pathOptions={{ color: "#0F2E40", weight: 3, fillColor: "#D9AE4E", fillOpacity: 1 }}>
        <Tooltip direction="top" offset={[0, -8]} permanent>
          Site
        </Tooltip>
      </CircleMarker>
    </MapContainer>
  );
}

export function LayerMap({ visible }: { visible: Record<LayerId, boolean> }) {
  return (
    <MapContainer center={MAP_CENTER} zoom={17} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={19} />

      {visible.parcels &&
        GEO.parcels.map((p) => (
          <Polygon key={p.label} positions={p.poly} pathOptions={{ color: colorOf("parcels"), weight: 1.5, dashArray: "4 4", fillOpacity: 0.04 }}>
            <Tooltip direction="center" permanent className="!bg-white/90 !text-xs">
              {p.label}
            </Tooltip>
          </Polygon>
        ))}

      {visible.contours &&
        GEO.contours.map((line, i) => (
          <Polyline key={i} positions={line} pathOptions={{ color: colorOf("contours"), weight: i % 5 === 0 ? 2.2 : 1.2, opacity: 0.8 }} />
        ))}

      {visible.boundary && (
        <Polygon positions={GEO.boundary} pathOptions={{ color: colorOf("boundary"), weight: 3.5, fillOpacity: 0.08 }} />
      )}

      {visible.ert &&
        GEO.ert.map((line, i) => (
          <Polyline key={i} positions={line} pathOptions={{ color: colorOf("ert"), weight: 4, dashArray: "10 6" }}>
            <Tooltip sticky>ERT line L-{i + 1}</Tooltip>
          </Polyline>
        ))}

      {visible.points &&
        GEO.points.map((pt) => (
          <CircleMarker
            key={pt.id}
            center={pt.p}
            radius={7}
            pathOptions={{ color: "#D9AE4E", weight: 2.5, fillColor: colorOf("points"), fillOpacity: 1 }}
          >
            <Tooltip>
              <strong>{pt.id}</strong>
              <br />E {pt.e} · N {pt.n} · RL {pt.rl} m
            </Tooltip>
          </CircleMarker>
        ))}
    </MapContainer>
  );
}
