import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target } from "lucide-react";
import "leaflet/dist/leaflet.css";

// Fix default Leaflet icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  type: "tourist" | "emergency" | "safe-zone" | "danger-zone";
  name: string;
}

const createCustomIcon = (type: string) => {
  const colors: Record<string, string> = {
    tourist: "#3b82f6",
    emergency: "#ef4444",
    "safe-zone": "#10b981",
    "danger-zone": "#f59e0b",
  };
  return L.divIcon({
    html: `<div style="background-color: ${colors[type]}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    className: "",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

// Center Button component
function CenterButton({
  center,
  addDemoMarker,
}: {
  center: [number, number];
  addDemoMarker: (lat: number, lng: number) => void;
}) {
  const map = useMap();
  const handleCenter = () => {
    map.setView(center, map.getZoom());
    const randomOffset = () => (Math.random() - 0.5) * 0.002;
    addDemoMarker(center[0] + randomOffset(), center[1] + randomOffset());
  };
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCenter}
      className="absolute top-4 right-16 z-[1000] bg-white/90 backdrop-blur-sm"
    >
      <Target className="h-4 w-4 mr-2" />
      Center Me
    </Button>
  );
}

export const SafetyMap = ({
  userRole,
}: {
  userRole: "tourist" | "admin";
}) => {
  const [userLocation, setUserLocation] = useState<[number, number]>([
    40.7128, -74.006,
  ]); // default NYC
  const [markers, setMarkers] = useState<MapMarker[]>([
    { id: "1", lat: 40.7128, lng: -74.006, type: "tourist", name: "Demo Tourist" },
    { id: "2", lat: 40.758, lng: -73.9855, type: "emergency", name: "Demo Emergency" },
    { id: "3", lat: 40.7505, lng: -73.9934, type: "safe-zone", name: "Demo Safe Zone" },
    { id: "4", lat: 40.7282, lng: -73.9942, type: "danger-zone", name: "Demo Danger Zone" },
  ]);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          setUserLocation([pos.coords.latitude, pos.coords.longitude]),
        () => console.log("Location access denied")
      );
    }
  }, []);

  const addDemoMarker = (lat: number, lng: number) => {
    setMarkers((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        lat,
        lng,
        type: Math.random() > 0.5 ? "emergency" : "safe-zone",
        name: Math.random() > 0.5 ? "Emergency Zone" : "Safe Zone",
      },
    ]);
  };

  return (
    <Card className={userRole === "admin" ? "bg-dashboard-card border-dashboard-card" : ""}>
      <CardContent className="p-0">
        <div className="relative w-full h-[500px]"> {/* ensure height */}
          <MapContainer center={userLocation} zoom={13} style={{ height: "100%", width: "100%" }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {markers.map((marker) => (
              <Marker
                key={marker.id}
                position={[marker.lat, marker.lng]}
                icon={createCustomIcon(marker.type)}
              >
                <Popup>{marker.name}</Popup>
              </Marker>
            ))}
            <CenterButton center={userLocation} addDemoMarker={addDemoMarker} />
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  );
};
