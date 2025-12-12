import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L, { LatLngExpression } from "leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = new L.Icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const center: LatLngExpression = [33.044643, -96.993822];

interface Shelter {
  shelter_id: number;
  name: string;
  type?: string;
  address?: string;
  city?: string;
  zipcode?: string;
  county?: string;
  phone_number?: string;
  website?: string;
  latitude: number;
  longitude: number;
}

export default function ResourceMap() {
  const [shelters, setShelters] = useState<Shelter[]>([]);

  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5002";

  useEffect(() => {
  fetch(`${BACKEND_URL}/api/shelters`)
    .then((res) => res.json())
    .then((data: Shelter[]) => {
      const validData = data
        .map((s) => ({
          ...s,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
        }))
        .filter(
          (s) => !isNaN(s.latitude) && !isNaN(s.longitude)
        );

      console.log("Number of shelters fetched:", validData.length);
      setShelters(validData);
    })
    .catch((err) => console.error("Failed to fetch shelters:", err));
  }, []);

  return (
    <MapContainer
      center={center}
      zoom={10}
      scrollWheelZoom={true}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {shelters.map((shelter) => (
        <Marker
          key={shelter.shelter_id}
          position={[shelter.latitude, shelter.longitude] as LatLngExpression}
        >
          <Popup>
            <strong>{shelter.name}</strong>
            <br />
            Type: {shelter.type || "N/A"}
            <br />
            Address: {shelter.address || "N/A"}
            <br />
            Phone: {shelter.phone_number || "N/A"}
            <br />
            Website:{" "}
            {shelter.website ? (
              <a href={shelter.website} target="_blank" rel="noreferrer">
                Link
              </a>
            ) : (
              "N/A"
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
