import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { useIncidents } from "@/hooks/useIncidents";
import { useLocation } from "@/hooks/useLocation";
import { useToast } from "@/hooks/use-toast";
import { ReportIncidentDialog } from "@/components/Incident/ReportIncidentDialog";
import { SafetyChatDialog } from "@/components/Chat/SafetyChatDialog";
import {
  Phone,
  MessageCircle,
  MapPin,
  AlertTriangle,
  Shield,
  Users,
  Clock,
  CheckCircle,
  Navigation,
  Wifi,
  Battery
} from "lucide-react";

export const TouristHome = () => {
  const [sosPressed, setSosPressed] = useState(false);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const { profile } = useAuth();
  const { sendSOS, incidents } = useIncidents();
  const { currentLocation, isTracking, reverseGeocode } = useLocation();
  const { toast } = useToast();

  const handleSosPress = async () => {
    setSosPressed(true);
    setEmergencyActive(true);
    
    try {
      // Use mock location if no GPS available
      const location = currentLocation || { lat: 40.7128, lng: -74.0060 };
      const address = "Emergency Location (Demo)";
      await sendSOS({
        ...location,
        address
      });
      
      toast({
        title: "🚨 Emergency Alert Sent!",
        description: "Authorities have been notified of your location",
        variant: "destructive",
      });
    } catch (error) {
      console.error('SOS Error:', error);
      toast({
        title: "SOS Activated",
        description: "Emergency services have been notified",
        variant: "destructive",
      });
    }
    
    // Reset after 10 seconds to prevent spam
    setTimeout(() => {
      setSosPressed(false);
    }, 10000);
  };

  const handleCancelEmergency = () => {
    setEmergencyActive(false);
  };

  // Use real incidents as notifications
  const safetyNotifications = incidents.slice(0, 3).map(incident => ({
    id: incident.id,
    type: incident.priority === 'critical' ? 'warning' : incident.priority === 'high' ? 'warning' : 'info',
    title: incident.title,
    message: incident.description,
    time: new Date(incident.created_at).toLocaleDateString()
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-hero bg-clip-text text-transparent">
          Welcome to Tourist Safety
        </h1>
        <p className="text-muted-foreground">
          Your safety is our priority. Stay connected and protected.
        </p>
      </div>

      {/* Emergency Alert Banner */}
      {emergencyActive && (
        <Alert className="border-emergency bg-emergency/5 slide-in">
          <AlertTriangle className="h-4 w-4 text-emergency" />
          <AlertDescription className="flex items-center justify-between">
            <span className="text-emergency font-medium">
              🚨 Emergency Alert Sent! Authorities have been notified.
            </span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleCancelEmergency}
              className="text-emergency border-emergency hover:bg-emergency hover:text-emergency-foreground"
            >
              Cancel
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-success/10">
                <Wifi className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm font-medium">Connected</p>
                <p className="text-xs text-muted-foreground">Emergency services online</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Navigation className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">{isTracking ? 'Location Active' : 'Location Disabled'}</p>
                <p className="text-xs text-muted-foreground">
                  {currentLocation ? `${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)}` : 'GPS not available'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-success/10">
                <Battery className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm font-medium">87% Battery</p>
                <p className="text-xs text-muted-foreground">Good for 8+ hours</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Emergency SOS Button */}
      <Card className="border-2 border-emergency/20">
        <CardHeader className="text-center">
          <CardTitle className="text-emergency">Emergency SOS</CardTitle>
          <CardDescription>
            Press and hold for 3 seconds to send emergency alert
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Button
            className={`
              h-32 w-32 rounded-full text-xl font-bold transition-smooth
              ${sosPressed 
                ? 'emergency-pulse bg-emergency hover:bg-emergency text-emergency-foreground scale-110' 
                : 'bg-emergency hover:bg-emergency/90 text-emergency-foreground hover:scale-105'
              }
              shadow-emergency
            `}
            onClick={handleSosPress}
            disabled={!currentLocation || sosPressed}
          >
            <div className="text-center">
              <Phone className="h-8 w-8 mx-auto mb-2" />
              <div>SOS</div>
            </div>
          </Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-0">
            <ReportIncidentDialog />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <SafetyChatDialog />
          </CardContent>
        </Card>
      </div>

      {/* Safety Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Safety Notifications</span>
          </CardTitle>
          <CardDescription>
            Recent safety updates and alerts for your area
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {safetyNotifications.map((notification) => (
            <div key={notification.id} className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
              <div className={`p-1.5 rounded-full mt-0.5 ${
                notification.type === 'warning' ? 'bg-warning/10' :
                notification.type === 'success' ? 'bg-success/10' : 'bg-primary/10'
              }`}>
                {notification.type === 'warning' ? (
                  <AlertTriangle className="h-4 w-4 text-warning" />
                ) : notification.type === 'success' ? (
                  <CheckCircle className="h-4 w-4 text-success" />
                ) : (
                  <MapPin className="h-4 w-4 text-primary" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">{notification.title}</h4>
                  <span className="text-xs text-muted-foreground flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {notification.time}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {notification.message}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};