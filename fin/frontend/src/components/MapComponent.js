import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "400px",
  borderRadius: "12px",
  overflow: "hidden",
};

export default function MapComponent({ businessLocation, leads }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: apiKey || "",
  });

  if (!apiKey) {
    return <div className="card">Add VITE_GOOGLE_MAPS_API_KEY to show the map.</div>;
  }

  if (!isLoaded) return <div className="card">Loading map...</div>;

  const center = businessLocation || (leads[0] ? { lat: leads[0].lat, lng: leads[0].lon } : { lat: 0, lng: 0 });

  return (
    <div className="card">
      <h3>Map</h3>
      <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={12}>
        {businessLocation && (
          <Marker
            position={businessLocation}
            label="Biz"
            icon={{ url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png" }}
          />
        )}
        {leads.map((lead) => (
          <Marker
            key={lead.place_id}
            position={{ lat: lead.lat, lng: lead.lon }}
            label={lead.name.slice(0, 1)}
          />
        ))}
      </GoogleMap>
    </div>
  );
}
