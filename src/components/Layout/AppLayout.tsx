import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { TouristHome } from "@/components/Tourist/TouristHome";
import { AdminDashboard } from "@/components/Admin/AdminDashboard";
import { ComprehensiveAnalytics } from "@/components/Admin/ComprehensiveAnalytics";
import { IncidentManagement } from "@/components/Admin/IncidentManagement";
import { TouristProfiles } from "@/components/Admin/TouristProfiles";
import { SafetyMap } from "@/components/Map/SafetyMap";
import { MultilingualChatbot } from "@/components/AI/MultilingualChatbot";
import { DigitalIDCard } from "@/components/Blockchain/DigitalIDCard";
import { GeoFencingSystem } from "@/components/Safety/GeoFencingSystem";
import { AlertSettings } from "@/components/Safety/AlertSettings";
import { LiveLocationTracker } from "@/components/Safety/LiveLocationTracker";
import { ThemeToggle } from "@/components/Theme/ThemeToggle";
import {
  Shield,
  Users,
  Activity,
  MapPin,
  AlertTriangle,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Navigation,
  Bell
} from "lucide-react";

interface AppLayoutProps {
  children: React.ReactNode;
  userRole: "tourist" | "admin";
  onRoleChange: (role: "tourist" | "admin") => void;
}

export const AppLayout = ({ children, userRole, onRoleChange }: AppLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const { profile, signOut, updateProfile } = useAuth();

  const navigation = userRole === "admin" ? [
    { name: "Dashboard", icon: Activity, key: "dashboard" },
    { name: "Live Map", icon: MapPin, key: "map" },
    { name: "Incidents", icon: AlertTriangle, key: "incidents" },
    { name: "Tourists", icon: Users, key: "tourists" },
    { name: "Analytics", icon: Activity, key: "analytics" },
  ] : [
    { name: "Home", icon: Shield, key: "dashboard" },
    { name: "Map", icon: MapPin, key: "map" },
    { name: "Emergency Chat", icon: AlertTriangle, key: "chat" },
    { name: "Live Tracking", icon: Navigation, key: "tracking" },
    { name: "Settings", icon: Bell, key: "settings" },
    { name: "Profile", icon: User, key: "profile" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        ${userRole === 'admin' ? 'bg-dashboard-bg border-dashboard-card' : 'bg-card border-border'}
        border-r
      `}>
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between px-4 border-b border-current/10">
            <div className="flex items-center space-x-2">
              <div className={`p-2 rounded-lg ${userRole === 'admin' ? 'bg-dashboard-accent' : 'bg-primary'}`}>
                <Shield className={`h-6 w-6 ${userRole === 'admin' ? 'text-white' : 'text-primary-foreground'}`} />
              </div>
              <div>
                <h1 className={`text-lg font-bold ${userRole === 'admin' ? 'text-dashboard-text' : 'text-foreground'}`}>
                  Tourist Safety
                </h1>
                <Badge variant={userRole === 'admin' ? 'secondary' : 'default'} className="text-xs">
                  {userRole === 'admin' ? 'Admin Panel' : 'Tourist App'}
                </Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 p-4">
            {navigation.map((item) => (
              <Button
                key={item.name}
                variant={activeTab === item.key ? (userRole === 'admin' ? 'secondary' : 'default') : 'ghost'}
                className={`w-full justify-start ${
                  userRole === 'admin' 
                    ? 'text-dashboard-text hover:text-dashboard-text hover:bg-dashboard-card' 
                    : 'text-foreground'
                }`}
                onClick={() => setActiveTab(item.key)}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Button>
            ))}
          </nav>

          {/* Role Switcher & Footer */}
          <div className="border-t border-current/10 p-4 space-y-4">
            <Card className="p-3">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="role-switch" className="text-sm font-medium">
                  Demo Mode
                </Label>
              </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor="role-switch" className="text-xs text-muted-foreground">
                Tourist
              </Label>
              <Switch
                id="role-switch"
                checked={userRole === 'admin'}
                onCheckedChange={(checked) => {
                  const newRole = checked ? 'admin' : 'tourist';
                  onRoleChange(newRole);
                }}
              />
              <Label htmlFor="role-switch" className="text-xs text-muted-foreground">
                Admin
              </Label>
            </div>
            </Card>

            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-full ${userRole === 'admin' ? 'bg-dashboard-card' : 'bg-muted'}`}>
                <User className={`h-4 w-4 ${userRole === 'admin' ? 'text-dashboard-text' : 'text-muted-foreground'}`} />
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${userRole === 'admin' ? 'text-dashboard-text' : 'text-foreground'}`}>
                  {profile?.full_name || 'User'}
                </p>
                <p className={`text-xs ${userRole === 'admin' ? 'text-dashboard-muted' : 'text-muted-foreground'}`}>
                  {profile?.email}
                </p>
                <p className={`text-xs font-mono ${userRole === 'admin' ? 'text-dashboard-muted' : 'text-muted-foreground'}`}>
                  ID: {profile?.digital_id}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className={`
          flex h-16 items-center justify-between border-b px-4 lg:px-8
          ${userRole === 'admin' ? 'bg-dashboard-bg border-dashboard-card' : 'bg-background border-border'}
        `}>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center space-x-4 ml-auto">
            <Badge 
              variant={userRole === 'admin' ? 'secondary' : 'default'} 
              className="hidden sm:inline-flex"
            >
              {userRole === 'admin' ? 'Emergency Response Center' : 'Tourist Safety App'}
            </Badge>
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setActiveTab('settings')}>
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Page content */}
        <main className={`
          flex-1 p-4 lg:p-8
          ${userRole === 'admin' ? 'bg-dashboard-bg min-h-[calc(100vh-4rem)]' : 'bg-background'}
        `}>
          {activeTab === "dashboard" && userRole === "admin" && <AdminDashboard />}
          {activeTab === "dashboard" && userRole === "tourist" && <TouristHome />}
          {activeTab === "map" && <SafetyMap userRole={userRole} />}
          {activeTab === "analytics" && userRole === "admin" && <ComprehensiveAnalytics />}
          {activeTab === "chat" && userRole === "tourist" && <MultilingualChatbot />}
          {activeTab === "tracking" && userRole === "tourist" && <LiveLocationTracker />}
          {activeTab === "settings" && <AlertSettings />}
          {activeTab === "incidents" && userRole === "admin" && <IncidentManagement />}
          {activeTab === "tourists" && userRole === "admin" && <TouristProfiles />}
          {activeTab === "profile" && userRole === "tourist" && (
            <div className="space-y-6">
              <DigitalIDCard />
              <GeoFencingSystem />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};