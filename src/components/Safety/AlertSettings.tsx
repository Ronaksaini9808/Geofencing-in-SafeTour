import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Bell,
  Shield,
  MapPin,
  Smartphone,
  LogOut,
  Volume2,
  Vibrate,
  Globe,
  Moon,
  Sun,
  Settings as SettingsIcon
} from "lucide-react";
import { useTheme } from "@/components/Theme/ThemeProvider";

export const AlertSettings = () => {
  const { signOut, profile, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  
  const [settings, setSettings] = useState({
    sosAlerts: true,
    geoFenceAlerts: true,
    emergencyNotifications: true,
    locationTracking: true,
    soundAlerts: true,
    vibrationAlerts: true,
    pushNotifications: true,
    emergencyContacts: true,
    alertRadius: [5], // km
    language: 'en'
  });

  const [emergencyContacts, setEmergencyContacts] = useState([
    { name: "Emergency Services", number: "911", type: "emergency" },
    { name: "Family Contact", number: "+1234567890", type: "family" },
    { name: "Local Police", number: "100", type: "police" }
  ]);

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    toast({
      title: "Settings Updated",
      description: `${key} has been ${value ? 'enabled' : 'disabled'}`,
    });
  };

  const handleSaveSettings = async () => {
    try {
      // In a real app, you'd save settings to a user preferences table
      // For now, just show success
      toast({
        title: "Success",
        description: "Settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await signOut();
    toast({
      title: "Logged out",
      description: "You have been safely logged out",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Settings</h2>
          <p className="text-muted-foreground">
            Manage your safety preferences and account settings
          </p>
        </div>
        <Button onClick={handleLogout} variant="outline" className="flex items-center space-x-2">
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </Button>
      </div>

      {/* Theme Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Moon className="h-5 w-5" />
            <span>Appearance</span>
          </CardTitle>
          <CardDescription>Customize the app's visual appearance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="theme-mode">Theme Mode</Label>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">
                  <div className="flex items-center space-x-2">
                    <Sun className="h-4 w-4" />
                    <span>Light</span>
                  </div>
                </SelectItem>
                <SelectItem value="dark">
                  <div className="flex items-center space-x-2">
                    <Moon className="h-4 w-4" />
                    <span>Dark</span>
                  </div>
                </SelectItem>
                <SelectItem value="system">
                  <div className="flex items-center space-x-2">
                    <SettingsIcon className="h-4 w-4" />
                    <span>System</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Alert Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <span>Alert Preferences</span>
          </CardTitle>
          <CardDescription>Control how you receive safety notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="sos-alerts">Emergency SOS Alerts</Label>
                <p className="text-sm text-muted-foreground">Receive alerts when SOS is activated</p>
              </div>
              <Switch
                id="sos-alerts"
                checked={settings.sosAlerts}
                onCheckedChange={(value) => handleSettingChange('sosAlerts', value)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="geo-alerts">Geo-fence Alerts</Label>
                <p className="text-sm text-muted-foreground">Notifications when entering restricted areas</p>
              </div>
              <Switch
                id="geo-alerts"
                checked={settings.geoFenceAlerts}
                onCheckedChange={(value) => handleSettingChange('geoFenceAlerts', value)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="emergency-notifications">Emergency Notifications</Label>
                <p className="text-sm text-muted-foreground">Critical safety notifications from authorities</p>
              </div>
              <Switch
                id="emergency-notifications"
                checked={settings.emergencyNotifications}
                onCheckedChange={(value) => handleSettingChange('emergencyNotifications', value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="sound-alerts">Sound Alerts</Label>
                <p className="text-sm text-muted-foreground">Play sound for notifications</p>
              </div>
              <Switch
                id="sound-alerts"
                checked={settings.soundAlerts}
                onCheckedChange={(value) => handleSettingChange('soundAlerts', value)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="vibration-alerts">Vibration Alerts</Label>
                <p className="text-sm text-muted-foreground">Vibrate for notifications</p>
              </div>
              <Switch
                id="vibration-alerts"
                checked={settings.vibrationAlerts}
                onCheckedChange={(value) => handleSettingChange('vibrationAlerts', value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Alert Radius: {settings.alertRadius[0]} km</Label>
            <p className="text-sm text-muted-foreground">Distance for geo-fence alerts</p>
            <Slider
              value={settings.alertRadius}
              onValueChange={(value) => handleSettingChange('alertRadius', value)}
              max={50}
              min={1}
              step={1}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Settings */}
      <Card>
        <CardContent className="pt-6">
          <Button onClick={handleSaveSettings} className="w-full">
            Save All Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};