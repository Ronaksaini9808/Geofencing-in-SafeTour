import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIncidents } from '@/hooks/useIncidents';
import { useToast } from '@/hooks/use-toast';
import {
  AlertTriangle,
  Clock,
  MapPin,
  Phone,
  Eye,
  CheckCircle,
  Navigation,
  Search,
  Filter,
  Download,
  Users,
  TrendingUp,
  Shield
} from 'lucide-react';

export const IncidentManagement = () => {
  const { incidents, updateIncident, loading } = useIncidents();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const { toast } = useToast();

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.tourist_id.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || incident.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || incident.priority === priorityFilter;
    const matchesType = typeFilter === 'all' || incident.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  const handleStatusUpdate = async (incidentId: string, newStatus: string) => {
    try {
      await updateIncident(incidentId, { 
        status: newStatus,
        resolved_at: newStatus === 'resolved' ? new Date().toISOString() : null
      });
      
      toast({
        title: "Status Updated",
        description: `Incident marked as ${newStatus}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update incident status",
        variant: "destructive",
      });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-50';
      case 'investigating': return 'text-orange-600 bg-orange-50';
      case 'responded': return 'text-blue-600 bg-blue-50';
      case 'resolved': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const stats = {
    total: incidents.length,
    active: incidents.filter(i => i.status === 'active').length,
    investigating: incidents.filter(i => i.status === 'investigating').length,
    resolved: incidents.filter(i => i.status === 'resolved').length,
    critical: incidents.filter(i => i.priority === 'critical').length,
    high: incidents.filter(i => i.priority === 'high').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-dashboard-text">Incident Management</h1>
        <p className="text-dashboard-muted">Monitor and manage emergency incidents and safety reports</p>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-dashboard-accent/10">
                <AlertTriangle className="h-5 w-5 text-dashboard-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.total}</p>
                <p className="text-xs text-dashboard-muted">Total Incidents</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.active}</p>
                <p className="text-xs text-dashboard-muted">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-orange-100">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.investigating}</p>
                <p className="text-xs text-dashboard-muted">Investigating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.resolved}</p>
                <p className="text-xs text-dashboard-muted">Resolved</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-red-100">
                <Shield className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.critical}</p>
                <p className="text-xs text-dashboard-muted">Critical</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-orange-100">
                <TrendingUp className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.high}</p>
                <p className="text-xs text-dashboard-muted">High Priority</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="bg-dashboard-card border-dashboard-card">
        <CardHeader>
          <CardTitle className="text-dashboard-text flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filters & Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search incidents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="responded">Responded</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="sos">SOS Emergency</SelectItem>
                <SelectItem value="medical">Medical</SelectItem>
                <SelectItem value="theft">Theft</SelectItem>
                <SelectItem value="harassment">Harassment</SelectItem>
                <SelectItem value="geo_fence_violation">Geo-fence Violation</SelectItem>
                <SelectItem value="report">General Report</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" className="text-dashboard-text border-dashboard-muted">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Incidents List */}
      <Card className="bg-dashboard-card border-dashboard-card">
        <CardHeader>
          <CardTitle className="text-dashboard-text">
            Incidents ({filteredIncidents.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8 text-dashboard-muted">Loading incidents...</div>
            ) : filteredIncidents.length === 0 ? (
              <div className="text-center py-8 text-dashboard-muted">
                No incidents match your current filters
              </div>
            ) : (
              filteredIncidents.map((incident) => (
                <div key={incident.id} className="p-4 rounded-lg bg-dashboard-bg/50 border border-dashboard-card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <Badge className={getPriorityColor(incident.priority)}>
                        {incident.priority.toUpperCase()}
                      </Badge>
                      <Badge className={getStatusColor(incident.status)}>
                        {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                      </Badge>
                      <Badge variant="outline" className="text-dashboard-text border-dashboard-muted">
                        {incident.type.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-dashboard-muted" />
                      <span className="text-sm text-dashboard-muted">
                        {new Date(incident.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-dashboard-muted">Incident</p>
                      <p className="font-medium text-dashboard-text">{incident.title}</p>
                    </div>
                    <div>
                      <p className="text-sm text-dashboard-muted">Tourist ID</p>
                      <p className="font-mono text-xs text-dashboard-text">
                        {incident.tourist_id.slice(0, 16)}...
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-dashboard-muted">Location</p>
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-3 w-3 text-dashboard-accent" />
                        <p className="text-xs text-dashboard-text">
                          {(incident.location as any)?.address || 
                           `${(incident.location as any)?.lat?.toFixed(4)}, ${(incident.location as any)?.lng?.toFixed(4)}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {incident.description && (
                    <div className="mb-4">
                      <p className="text-sm text-dashboard-muted">Description</p>
                      <p className="text-sm text-dashboard-text">{incident.description}</p>
                    </div>
                  )}

                  <div className="flex items-center space-x-2 flex-wrap gap-2">
                    <Button size="sm" variant="outline" className="text-dashboard-text border-dashboard-muted">
                      <Eye className="h-4 w-4 mr-2" />
                      Details
                    </Button>
                    
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-dashboard-text border-dashboard-muted"
                      onClick={() => window.open(`https://maps.google.com/?q=${(incident.location as any)?.lat},${(incident.location as any)?.lng}`, '_blank')}
                    >
                      <Navigation className="h-4 w-4 mr-2" />
                      Map
                    </Button>

                    {incident.status === 'active' && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-orange-600 border-orange-600"
                        onClick={() => handleStatusUpdate(incident.id, 'investigating')}
                      >
                        Start Investigation
                      </Button>
                    )}

                    {incident.status === 'investigating' && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-blue-600 border-blue-600"
                        onClick={() => handleStatusUpdate(incident.id, 'responded')}
                      >
                        Mark Responded
                      </Button>
                    )}

                    {(incident.status === 'active' || incident.status === 'investigating' || incident.status === 'responded') && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-green-600 border-green-600"
                        onClick={() => handleStatusUpdate(incident.id, 'resolved')}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Resolve
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};