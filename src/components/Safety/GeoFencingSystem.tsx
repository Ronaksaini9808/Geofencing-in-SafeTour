import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useLocation } from "@/hooks/useLocation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  MapPin,
  Shield,
  AlertTriangle,
  CheckCircle,
  Target,
  Activity,
  Bell,
  Settings,
  Eye,
  Zap,
  Navigation
} from "lucide-react";

interface GeoFence {
  id: string;
  name: string;
  type: 'safe' | 'warning' | 'restricted' | 'emergency';
  coordinates: { lat: number; lng: number }[];
  radius?: number;
  description: string;
  isActive: boolean;
  alertEnabled: boolean;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

interface GeoFenceAlert {
  id: string;
  fenceId: string;
  fenceName: string;
  type: 'entry' | 'exit' | 'proximity';
  timestamp: Date;
  handled: boolean;
}

export const GeoFencingSystem = () => {
  const { currentLocation, isTracking } = useLocation();
  const { profile } = useAuth();
  const { toast } = useToast();
  
  const [geoFences, setGeoFences] = useState<GeoFence[]>([]);
  const [alerts, setAlerts] = useState<GeoFenceAlert[]>([]);
  const [systemEnabled, setSystemEnabled] = useState(true);
  const [activeAlerts, setActiveAlerts] = useState(0);
  const [proximityWarnings, setProximityWarnings] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);

  useEffect(() => {
    // Initialize with mock geo-fences
    const mockGeoFences: GeoFence[] = [
      {
        id: '1',
        name: 'Tourist Information Center',
        type: 'safe',
        coordinates: [
          { lat: 40.7505, lng: -73.9934 },
          { lat: 40.7515, lng: -73.9934 },
          { lat: 40.7515, lng: -73.9924 },
          { lat: 40.7505, lng: -73.9924 }
        ],
        description: 'Safe zone with tourist assistance available',
        isActive: true,
        alertEnabled: true,
        riskLevel: 'low'
      },
      {
        id: '2',
        name: 'Construction Zone',
        type: 'warning',
        coordinates: [
          { lat: 40.7480, lng: -73.9950 },
          { lat: 40.7490, lng: -73.9950 },
          { lat: 40.7490, lng: -73.9940 },
          { lat: 40.7480, lng: -73.9940 }
        ],
        description: 'Active construction - proceed with caution',
        isActive: true,
        alertEnabled: true,
        riskLevel: 'medium'
      },
      {
        id: '3',
        name: 'Restricted Military Area',
        type: 'restricted',
        coordinates: [
          { lat: 40.7460, lng: -73.9970 },
          { lat: 40.7470, lng: -73.9970 },
          { lat: 40.7470, lng: -73.9960 },
          { lat: 40.7460, lng: -73.9960 }
        ],
        description: 'No public access - unauthorized entry prohibited',
        isActive: true,
        alertEnabled: true,
        riskLevel: 'high'
      }
    ];
    
    setGeoFences(mockGeoFences);
  }, []);

  const handleToggleFence = (fenceId: string) => {
    setGeoFences(prev =>
      prev.map(fence =>
        fence.id === fenceId
          ? { ...fence, alertEnabled: !fence.alertEnabled }
          : fence
      )
    );
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'safe': return 'bg-success text-success-foreground';
      case 'warning': return 'bg-warning text-warning-foreground';
      case 'restricted': return 'bg-destructive text-destructive-foreground';
      case 'emergency': return 'bg-purple-500 text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'safe': return CheckCircle;
      case 'warning': return AlertTriangle;
      case 'restricted': return Shield;
      case 'emergency': return Zap;
      default: return MapPin;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Geo-Fencing System</h2>
          <p className="text-muted-foreground">
            Real-time location monitoring and safety alerts
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={systemEnabled ? "default" : "secondary"}>
            {systemEnabled ? 'Active' : 'Inactive'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSystemEnabled(!systemEnabled)}
          >
            <Settings className="h-4 w-4 mr-2" />
            {systemEnabled ? 'Disable' : 'Enable'}
          </Button>
        </div>
      </div>

      {/* System Status */}
      <Card className={systemEnabled ? "border-success" : "border-muted"}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className={`p-2 rounded-full ${systemEnabled ? 'bg-success/10' : 'bg-muted'}`}>
              <Activity className={`h-5 w-5 ${systemEnabled ? 'text-success' : 'text-muted-foreground'}`} />
            </div>
            <span>System Status</span>
            {activeAlerts > 0 && (
              <Badge variant="destructive" className="ml-2">
                {activeAlerts} alerts
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            {systemEnabled && isTracking
              ? 'Monitoring your location for safety alerts'
              : 'Geo-fencing system is currently disabled'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{geoFences.filter(f => f.isActive).length}</p>
              <p className="text-sm text-muted-foreground">Active Geo-fences</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-success">{geoFences.filter(f => f.type === 'safe').length}</p>
              <p className="text-sm text-muted-foreground">Safe Zones</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-destructive">{geoFences.filter(f => f.type === 'restricted').length}</p>
              <p className="text-sm text-muted-foreground">Restricted Areas</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Geo-fences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Active Geo-fences</span>
          </CardTitle>
          <CardDescription>Manage location-based safety zones and restrictions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {geoFences.map((fence) => {
            const TypeIcon = getTypeIcon(fence.type);
            return (
              <div key={fence.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${fence.type === 'safe' ? 'bg-success/10' : fence.type === 'warning' ? 'bg-warning/10' : 'bg-destructive/10'}`}>
                    <TypeIcon className={`h-4 w-4 ${fence.type === 'safe' ? 'text-success' : fence.type === 'warning' ? 'text-warning' : 'text-destructive'}`} />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-medium">{fence.name}</p>
                      <Badge className={getTypeColor(fence.type)}>
                        {fence.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{fence.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={fence.alertEnabled}
                    onCheckedChange={() => handleToggleFence(fence.id)}
                  />
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* System Notice */}
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Geo-fencing uses GPS technology to monitor your location and provide safety alerts. 
          Your location data is encrypted and only shared with authorized emergency services when necessary.
        </AlertDescription>
      </Alert>
    </div>
  );
};