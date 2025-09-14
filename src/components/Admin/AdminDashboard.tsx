import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useIncidents } from "@/hooks/useIncidents";
import { useAuth } from "@/hooks/useAuth";
import {
  AlertTriangle,
  Users,
  MapPin,
  Clock,
  TrendingUp,
  Shield,
  Activity,
  Phone,
  CheckCircle,
  XCircle,
  Eye,
  Navigation
} from "lucide-react";

export const AdminDashboard = () => {
  const { incidents, updateIncident } = useIncidents();
  const { profile } = useAuth();

  const stats = {
    totalTourists: 1247,
    activeAlerts: incidents.filter(i => i.status === 'active').length,
    todayIncidents: incidents.filter(i => {
      const today = new Date().toDateString();
      return new Date(i.created_at).toDateString() === today;
    }).length,
    responseTime: "2.3 min",
    safetyScore: 94
  };

  const handleResolveIncident = async (incidentId: string) => {
    await updateIncident(incidentId, { status: 'resolved' });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-emergency text-emergency-foreground';
      case 'medium': return 'bg-warning text-warning-foreground';
      case 'low': return 'bg-success text-success-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-emergency';
      case 'investigating': return 'text-warning';
      case 'responded': return 'text-primary';
      case 'resolved': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-dashboard-text">Emergency Response Center</h1>
        <p className="text-dashboard-muted">Real-time monitoring and incident management</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-dashboard-accent/10">
                <Users className="h-5 w-5 text-dashboard-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.totalTourists}</p>
                <p className="text-xs text-dashboard-muted">Registered Tourists</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-emergency/10">
                <AlertTriangle className="h-5 w-5 text-emergency" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.activeAlerts}</p>
                <p className="text-xs text-dashboard-muted">Active Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Activity className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.todayIncidents}</p>
                <p className="text-xs text-dashboard-muted">Today's Incidents</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.responseTime}</p>
                <p className="text-xs text-dashboard-muted">Avg Response</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Shield className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.safetyScore}%</p>
                <p className="text-xs text-dashboard-muted">Safety Score</p>
                <Progress value={stats.safetyScore} className="h-1 mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Incidents */}
      <Card className="bg-dashboard-card border-dashboard-card">
        <CardHeader>
          <CardTitle className="text-dashboard-text flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-emergency" />
            <span>Active Incidents</span>
          </CardTitle>
          <CardDescription className="text-dashboard-muted">
            Real-time incident monitoring and response management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {incidents.slice(0, 10).map((incident) => (
              <div key={incident.id} className="p-4 rounded-lg bg-dashboard-bg/50 border border-dashboard-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <Badge className={getPriorityColor(incident.priority)}>
                      {incident.priority.toUpperCase()}
                    </Badge>
                    <Badge variant="outline" className="text-dashboard-text border-dashboard-muted">
                      {incident.tourist_id.slice(0, 8)}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-dashboard-muted" />
                    <span className="text-sm text-dashboard-muted">
                      {new Date(incident.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-dashboard-muted">Tourist ID</p>
                    <p className="font-medium text-dashboard-text font-mono text-xs">
                      {incident.tourist_id.slice(0, 16)}...
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-dashboard-muted">Incident Type</p>
                    <p className="font-medium text-dashboard-text">{incident.title}</p>
                  </div>
                  <div>
                    <p className="text-sm text-dashboard-muted">Location</p>
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3 w-3 text-dashboard-accent" />
                      <p className="font-medium text-dashboard-text text-xs">
                        {(incident.location as any)?.address || `${(incident.location as any)?.lat?.toFixed(4)}, ${(incident.location as any)?.lng?.toFixed(4)}`}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-dashboard-muted">Status</p>
                    <p className={`font-medium ${getStatusColor(incident.status)}`}>
                      {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                    </p>
                  </div>
                </div>

                <div className="mb-2">
                  <p className="text-sm text-dashboard-muted">Description</p>
                  <p className="text-sm text-dashboard-text">{incident.description}</p>
                </div>

                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="outline" className="text-dashboard-text border-dashboard-muted">
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-dashboard-text border-dashboard-muted"
                    onClick={() => window.open(`https://maps.google.com/?q=${(incident.location as any)?.lat},${(incident.location as any)?.lng}`, '_blank')}
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    View on Map
                  </Button>
                  {incident.status !== 'resolved' && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-success border-success ml-auto"
                      onClick={() => handleResolveIncident(incident.id)}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark Resolved
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {incidents.length === 0 && (
              <div className="text-center py-8 text-dashboard-muted">
                No incidents to display
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-dashboard-card border-dashboard-card hover:bg-dashboard-card/80 cursor-pointer transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-dashboard-accent/10">
                <MapPin className="h-6 w-6 text-dashboard-accent" />
              </div>
              <div>
                <h3 className="font-semibold text-dashboard-text">Live Map View</h3>
                <p className="text-sm text-dashboard-muted">Monitor all tourist locations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card hover:bg-dashboard-card/80 cursor-pointer transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-warning/10">
                <TrendingUp className="h-6 w-6 text-warning" />
              </div>
              <div>
                <h3 className="font-semibold text-dashboard-text">Analytics</h3>
                <p className="text-sm text-dashboard-muted">View safety reports & trends</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card hover:bg-dashboard-card/80 cursor-pointer transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-success/10">
                <Users className="h-6 w-6 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-dashboard-text">Tourist Profiles</h3>
                <p className="text-sm text-dashboard-muted">Manage tourist database</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};