import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "@/hooks/useLocation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Navigation,
  MapPin,
  Clock,
  Activity,
  AlertTriangle,
  CheckCircle,
  Satellite,
  Battery,
  Signal,
  Shield,
  Target,
  Eye,
  EyeOff
} from "lucide-react";

export const LiveLocationTracker = () => {
  const { 
    currentLocation, 
    isTracking, 
    startLocationTracking, 
    stopLocationTracking,
    locationHistory,
    getLocationHistory,
    reverseGeocode
  } = useLocation();
  
  const { profile } = useAuth();
  const { toast } = useToast();
  
  const [address, setAddress] = useState<string>("");
  const [accuracy, setAccuracy] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(0);
  const [heading, setHeading] = useState<number>(0);
  const [isVisible, setIsVisible] = useState(true);
  const [batteryLevel, setBatteryLevel] = useState(87);

  useEffect(() => {
    if (currentLocation) {
      updateLocationDetails();
      getLocationHistory();
    }
  }, [currentLocation]);

  useEffect(() => {
    // Simulate real-time updates for demo
    const interval = setInterval(() => {
      setAccuracy(Math.floor(Math.random() * 10) + 3);
      setSpeed(Math.floor(Math.random() * 5));
      setHeading(Math.floor(Math.random() * 360));
      setBatteryLevel(prev => Math.max(20, prev - 0.1));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const updateLocationDetails = async () => {
    if (currentLocation) {
      try {
        const locationAddress = await reverseGeocode(currentLocation.lat, currentLocation.lng);
        setAddress(locationAddress);
      } catch (error) {
        console.error('Error getting address:', error);
      }
    }
  };

  const handleToggleTracking = async () => {
    if (isTracking) {
      stopLocationTracking();
      toast({
        title: "Location Tracking Stopped",
        description: "Your location is no longer being tracked",
      });
    } else {
      await startLocationTracking();
      toast({
        title: "Location Tracking Started",
        description: "Your location is now being monitored for safety",
      });
    }
  };

  const formatCoordinate = (coord: number, type: 'lat' | 'lng') => {
    const direction = type === 'lat' 
      ? (coord >= 0 ? 'N' : 'S') 
      : (coord >= 0 ? 'E' : 'W');
    return `${Math.abs(coord).toFixed(6)}° ${direction}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Live Location Tracking</h2>
          <p className="text-muted-foreground">
            Real-time GPS monitoring for enhanced safety
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={handleToggleTracking}
            variant={isTracking ? "destructive" : "default"}
            className="flex items-center space-x-2"
          >
            <Navigation className="h-4 w-4" />
            <span>{isTracking ? 'Stop Tracking' : 'Start Tracking'}</span>
          </Button>
        </div>
      </div>

      {/* Tracking Status */}
      <Card className={isTracking ? "border-success" : "border-muted"}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className={`p-2 rounded-full ${isTracking ? 'bg-success/10' : 'bg-muted'}`}>
              <Activity className={`h-5 w-5 ${isTracking ? 'text-success' : 'text-muted-foreground'}`} />
            </div>
            <span>Tracking Status</span>
            <Badge variant={isTracking ? "default" : "secondary"}>
              {isTracking ? 'Active' : 'Inactive'}
            </Badge>
          </CardTitle>
          <CardDescription>
            {isTracking 
              ? 'Your location is being monitored and shared with emergency services'
              : 'Location tracking is disabled. Start tracking for enhanced safety'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isTracking && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                For your safety, we recommend keeping location tracking enabled while traveling.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Current Location */}
      {currentLocation && isTracking && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-primary" />
                <span>Current Location</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium break-words">{address || 'Loading address...'}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Latitude</p>
                  <p className="font-mono text-sm">
                    {formatCoordinate(currentLocation.lat, 'lat')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Longitude</p>
                  <p className="font-mono text-sm">
                    {formatCoordinate(currentLocation.lng, 'lng')}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4 pt-2">
                <div className="flex items-center space-x-2">
                  <Satellite className="h-4 w-4 text-success" />
                  <span className="text-sm">GPS Active</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Signal className="h-4 w-4 text-success" />
                  <span className="text-sm">Strong Signal</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-primary" />
                <span>Location Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Accuracy</span>
                  <span className="text-sm font-medium">±{accuracy}m</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Speed</span>
                  <span className="text-sm font-medium">{speed} km/h</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Last Update</span>
                  <span className="text-sm font-medium">
                    {new Date().toLocaleTimeString()}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Device Battery</span>
                  <span className="text-sm font-medium">{batteryLevel.toFixed(0)}%</span>
                </div>
                <Progress value={batteryLevel} className="h-2" />
                <div className="flex items-center space-x-2 mt-2">
                  <Battery className={`h-4 w-4 ${batteryLevel > 20 ? 'text-success' : 'text-warning'}`} />
                  <span className={`text-sm ${batteryLevel > 20 ? 'text-success' : 'text-warning'}`}>
                    {batteryLevel > 20 ? 'Good' : 'Low Battery'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Privacy & Security */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-primary" />
            <span>Privacy & Security</span>
          </CardTitle>
          <CardDescription>Your location data is encrypted and secure</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-success/10">
                <CheckCircle className="h-4 w-4 text-success" />
              </div>
              <div>
                <p className="text-sm font-medium">End-to-End Encrypted</p>
                <p className="text-xs text-muted-foreground">Location data is encrypted</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-success/10">
                <CheckCircle className="h-4 w-4 text-success" />
              </div>
              <div>
                <p className="text-sm font-medium">Authorized Access Only</p>
                <p className="text-xs text-muted-foreground">Only emergency services</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-success/10">
                <CheckCircle className="h-4 w-4 text-success" />
              </div>
              <div>
                <p className="text-sm font-medium">Data Retention Policy</p>
                <p className="text-xs text-muted-foreground">Automatic cleanup</p>
              </div>
            </div>
          </div>

          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Your location is only shared with authorized emergency services and is automatically deleted after your trip ends.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};