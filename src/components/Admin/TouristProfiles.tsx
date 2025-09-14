import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useIncidents } from '@/hooks/useIncidents';
import {
  Users,
  Search,
  MapPin,
  Clock,
  Shield,
  AlertTriangle,
  Phone,
  Mail,
  Calendar,
  Activity,
  Eye,
  Download,
  Filter
} from 'lucide-react';

interface TouristProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  digital_id: string;
  created_at: string;
  updated_at: string;
  last_location?: any;
  incident_count: number;
  status: 'active' | 'inactive' | 'emergency';
}

export const TouristProfiles = () => {
  const [profiles, setProfiles] = useState<TouristProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<TouristProfile | null>(null);
  const { incidents } = useIncidents();
  const { toast } = useToast();

  const filteredProfiles = profiles.filter(profile =>
    profile.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    profile.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    profile.digital_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      
      // Fetch all tourist profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'tourist')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Get incident counts for each tourist
      const profilesWithStats = await Promise.all(
        profilesData.map(async (profile) => {
          // Get incident count
          const { count: incidentCount } = await supabase
            .from('incidents')
            .select('*', { count: 'exact', head: true })
            .eq('tourist_id', profile.id);

          // Get latest location
          const { data: locationData } = await supabase
            .from('tourist_locations')
            .select('*')
            .eq('tourist_id', profile.id)
            .order('timestamp', { ascending: false })
            .limit(1);

          // Determine status based on recent activity and incidents
          const recentIncidents = incidents.filter(i => 
            i.tourist_id === profile.id && 
            i.status === 'active' &&
            new Date(i.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
          );

          let status: 'active' | 'inactive' | 'emergency' = 'inactive';
          if (recentIncidents.some(i => i.priority === 'critical' || i.type === 'sos')) {
            status = 'emergency';
          } else if (locationData && locationData.length > 0) {
            const lastSeen = new Date(locationData[0].timestamp);
            const hoursSinceLastSeen = (Date.now() - lastSeen.getTime()) / (1000 * 60 * 60);
            status = hoursSinceLastSeen < 1 ? 'active' : 'inactive';
          }

          return {
            ...profile,
            incident_count: incidentCount || 0,
            last_location: locationData?.[0] || null,
            status
          };
        })
      );

      setProfiles(profilesWithStats);
    } catch (error: any) {
      console.error('Error fetching profiles:', error);
      toast({
        title: "Error",
        description: "Failed to load tourist profiles",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, [incidents]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500 text-white';
      case 'emergency': return 'bg-red-500 text-white';
      case 'inactive': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Activity className="h-3 w-3" />;
      case 'emergency': return <AlertTriangle className="h-3 w-3" />;
      case 'inactive': return <Clock className="h-3 w-3" />;
      default: return <Clock className="h-3 w-3" />;
    }
  };

  const getTouristIncidents = (touristId: string) => {
    return incidents.filter(i => i.tourist_id === touristId);
  };

  const stats = {
    total: profiles.length,
    active: profiles.filter(p => p.status === 'active').length,
    emergency: profiles.filter(p => p.status === 'emergency').length,
    inactive: profiles.filter(p => p.status === 'inactive').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-dashboard-text">Tourist Profiles</h1>
        <p className="text-dashboard-muted">Manage tourist registrations and monitor their safety status</p>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-dashboard-accent/10">
                <Users className="h-5 w-5 text-dashboard-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.total}</p>
                <p className="text-xs text-dashboard-muted">Total Tourists</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100">
                <Activity className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.active}</p>
                <p className="text-xs text-dashboard-muted">Active Now</p>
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
                <p className="text-2xl font-bold text-dashboard-text">{stats.emergency}</p>
                <p className="text-xs text-dashboard-muted">Emergency</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-gray-100">
                <Clock className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{stats.inactive}</p>
                <p className="text-xs text-dashboard-muted">Inactive</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tourist List */}
        <div className="lg:col-span-2">
          <Card className="bg-dashboard-card border-dashboard-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-dashboard-text flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Tourist Directory</span>
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" className="text-dashboard-text">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  <Button variant="outline" size="sm" className="text-dashboard-text">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tourists by name, email, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="text-center py-8 text-dashboard-muted">Loading profiles...</div>
                ) : filteredProfiles.length === 0 ? (
                  <div className="text-center py-8 text-dashboard-muted">
                    No tourists found matching your search
                  </div>
                ) : (
                  filteredProfiles.map((profile) => (
                    <div 
                      key={profile.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-smooth ${
                        selectedProfile?.id === profile.id 
                          ? 'bg-dashboard-accent/10 border-dashboard-accent' 
                          : 'bg-dashboard-bg/50 border-dashboard-card hover:bg-dashboard-card/50'
                      }`}
                      onClick={() => setSelectedProfile(profile)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarFallback>
                              {profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-medium text-dashboard-text">{profile.full_name}</h3>
                              <Badge className={getStatusColor(profile.status)}>
                                <div className="flex items-center space-x-1">
                                  {getStatusIcon(profile.status)}
                                  <span className="text-xs">{profile.status}</span>
                                </div>
                              </Badge>
                            </div>
                            <p className="text-sm text-dashboard-muted">{profile.email}</p>
                            <p className="text-xs font-mono text-dashboard-muted">{profile.digital_id}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-dashboard-text">
                            {profile.incident_count} incidents
                          </p>
                          <p className="text-xs text-dashboard-muted">
                            Joined {new Date(profile.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Selected Profile Details */}
        <div>
          <Card className="bg-dashboard-card border-dashboard-card">
            <CardHeader>
              <CardTitle className="text-dashboard-text">
                {selectedProfile ? 'Profile Details' : 'Select a Tourist'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedProfile ? (
                <div className="space-y-6">
                  {/* Profile Info */}
                  <div className="text-center">
                    <Avatar className="mx-auto mb-4 h-16 w-16">
                      <AvatarFallback>
                        {selectedProfile.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-semibold text-dashboard-text">{selectedProfile.full_name}</h3>
                    <p className="text-sm text-dashboard-muted">{selectedProfile.email}</p>
                    <Badge className={getStatusColor(selectedProfile.status)}>
                      {selectedProfile.status}
                    </Badge>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-dashboard-text">Contact Information</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-dashboard-muted" />
                        <span className="text-sm text-dashboard-text">{selectedProfile.email}</span>
                      </div>
                      {selectedProfile.phone && (
                        <div className="flex items-center space-x-2">
                          <Phone className="h-4 w-4 text-dashboard-muted" />
                          <span className="text-sm text-dashboard-text">{selectedProfile.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-dashboard-muted" />
                        <span className="text-sm text-dashboard-text font-mono">{selectedProfile.digital_id}</span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-dashboard-text">Recent Activity</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-dashboard-muted" />
                        <span className="text-sm text-dashboard-text">
                          Joined {new Date(selectedProfile.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-4 w-4 text-dashboard-muted" />
                        <span className="text-sm text-dashboard-text">
                          {selectedProfile.incident_count} total incidents
                        </span>
                      </div>
                      {selectedProfile.last_location && (
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-dashboard-muted" />
                          <span className="text-sm text-dashboard-text">
                            Last seen {new Date(selectedProfile.last_location.timestamp).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recent Incidents */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-dashboard-text">Recent Incidents</h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {getTouristIncidents(selectedProfile.id).slice(0, 5).map((incident) => (
                        <div key={incident.id} className="p-2 rounded bg-dashboard-bg/50">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-dashboard-text">{incident.title}</span>
                            <Badge variant="outline">
                              {incident.priority}
                            </Badge>
                          </div>
                          <p className="text-xs text-dashboard-muted">
                            {new Date(incident.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                      {getTouristIncidents(selectedProfile.id).length === 0 && (
                        <p className="text-sm text-dashboard-muted">No incidents recorded</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button className="w-full" variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      View Full History
                    </Button>
                    <Button className="w-full" variant="outline">
                      <MapPin className="h-4 w-4 mr-2" />
                      Track Location
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-dashboard-muted">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select a tourist from the list to view their profile details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};