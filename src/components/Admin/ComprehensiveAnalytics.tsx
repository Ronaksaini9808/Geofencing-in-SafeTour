import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useIncidents } from '@/hooks/useIncidents';
import { supabase } from '@/integrations/supabase/client';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart as PieChartIcon,
  MapPin,
  Clock,
  Users,
  AlertTriangle,
  Shield,
  Download,
  Calendar,
  Filter
} from 'lucide-react';

interface AnalyticsData {
  dailyIncidents: any[];
  incidentByType: any[];
  incidentByPriority: any[];
  responseTimeData: any[];
  touristActivity: any[];
  riskZones: any[];
  monthlyTrends: any[];
}

export const ComprehensiveAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    dailyIncidents: [],
    incidentByType: [],
    incidentByPriority: [],
    responseTimeData: [],
    touristActivity: [],
    riskZones: [],
    monthlyTrends: []
  });
  
  const [timeRange, setTimeRange] = useState('7d');
  const [loading, setLoading] = useState(true);
  const { incidents } = useIncidents();

  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0', '#ffb347'];

  const processAnalyticsData = useMemo(() => {
    if (!incidents.length) return analyticsData;

    const now = new Date();
    const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const startDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    const filteredIncidents = incidents.filter(
      incident => new Date(incident.created_at) >= startDate
    );

    // Daily incidents trend
    const dailyIncidents = Array.from({ length: daysAgo }, (_, i) => {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dayIncidents = filteredIncidents.filter(
        incident => new Date(incident.created_at).toDateString() === date.toDateString()
      );
      
      return {
        date: date.toLocaleDateString(),
        incidents: dayIncidents.length,
        critical: dayIncidents.filter(i => i.priority === 'critical').length,
        high: dayIncidents.filter(i => i.priority === 'high').length,
        medium: dayIncidents.filter(i => i.priority === 'medium').length,
        low: dayIncidents.filter(i => i.priority === 'low').length,
      };
    });

    // Incident by type
    const typeCount = filteredIncidents.reduce((acc, incident) => {
      const type = incident.type.replace('_', ' ');
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const incidentByType = Object.entries(typeCount).map(([type, count]) => ({
      type: type.charAt(0).toUpperCase() + type.slice(1),
      count,
      percentage: ((count / filteredIncidents.length) * 100).toFixed(1)
    }));

    // Incident by priority
    const priorityCount = filteredIncidents.reduce((acc, incident) => {
      acc[incident.priority] = (acc[incident.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const incidentByPriority = Object.entries(priorityCount).map(([priority, count]) => ({
      priority: priority.charAt(0).toUpperCase() + priority.slice(1),
      count,
      percentage: ((count / filteredIncidents.length) * 100).toFixed(1)
    }));

    // Response time analysis (simulated data based on priority)
    const responseTimeData = [
      { type: 'Critical', avgTime: 2.5, target: 3.0, incidents: priorityCount.critical || 0 },
      { type: 'High', avgTime: 4.2, target: 5.0, incidents: priorityCount.high || 0 },
      { type: 'Medium', avgTime: 8.7, target: 10.0, incidents: priorityCount.medium || 0 },
      { type: 'Low', avgTime: 15.3, target: 20.0, incidents: priorityCount.low || 0 },
    ];

    // Monthly trends (simulated for demo)
    const monthlyTrends = Array.from({ length: 6 }, (_, i) => {
      const month = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const monthIncidents = Math.floor(Math.random() * 50) + 20;
      return {
        month: month.toLocaleDateString('en', { month: 'short' }),
        incidents: monthIncidents,
        tourists: Math.floor(monthIncidents * 8 + Math.random() * 100),
        resolved: Math.floor(monthIncidents * 0.85),
      };
    });

    // Risk zones analysis (simulated based on incident locations)
    const riskZones = [
      { zone: 'Downtown Area', incidents: Math.floor(filteredIncidents.length * 0.3), riskLevel: 'High', lat: 28.6139, lng: 77.2090 },
      { zone: 'Tourist District', incidents: Math.floor(filteredIncidents.length * 0.25), riskLevel: 'Medium', lat: 28.6129, lng: 77.2295 },
      { zone: 'Market Area', incidents: Math.floor(filteredIncidents.length * 0.2), riskLevel: 'Medium', lat: 28.6507, lng: 77.2334 },
      { zone: 'Transport Hub', incidents: Math.floor(filteredIncidents.length * 0.15), riskLevel: 'Low', lat: 28.6448, lng: 77.2167 },
      { zone: 'Residential Area', incidents: Math.floor(filteredIncidents.length * 0.1), riskLevel: 'Low', lat: 28.5355, lng: 77.3910 },
    ];

    return {
      dailyIncidents,
      incidentByType,
      incidentByPriority,
      responseTimeData,
      touristActivity: monthlyTrends,
      riskZones,
      monthlyTrends
    };
  }, [incidents, timeRange]);

  useEffect(() => {
    setAnalyticsData(processAnalyticsData);
    setLoading(false);
  }, [processAnalyticsData]);

  const totalIncidents = incidents.length;
  const activeIncidents = incidents.filter(i => i.status === 'active').length;
  const resolvedIncidents = incidents.filter(i => i.status === 'resolved').length;
  const avgResponseTime = '4.2 min';
  const resolutionRate = totalIncidents > 0 ? ((resolvedIncidents / totalIncidents) * 100).toFixed(1) : '0';

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'High': return 'bg-red-500 text-white';
      case 'Medium': return 'bg-orange-500 text-white';
      case 'Low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dashboard-text">Analytics Dashboard</h1>
          <p className="text-dashboard-muted">Comprehensive safety analytics and insights</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="text-dashboard-text">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-dashboard-accent/10">
                <AlertTriangle className="h-5 w-5 text-dashboard-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{totalIncidents}</p>
                <p className="text-xs text-dashboard-muted">Total Incidents</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-red-100">
                <TrendingUp className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{activeIncidents}</p>
                <p className="text-xs text-dashboard-muted">Active Cases</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100">
                <Shield className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{resolutionRate}%</p>
                <p className="text-xs text-dashboard-muted">Resolution Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">{avgResponseTime}</p>
                <p className="text-xs text-dashboard-muted">Avg Response</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">1,247</p>
                <p className="text-xs text-dashboard-muted">Active Tourists</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trends" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">Incident Trends</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-dashboard-card border-dashboard-card">
              <CardHeader>
                <CardTitle className="text-dashboard-text flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Daily Incident Trends</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analyticsData.dailyIncidents}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="incidents" stroke="#8884d8" name="Total" />
                    <Line type="monotone" dataKey="critical" stroke="#ff4d4f" name="Critical" />
                    <Line type="monotone" dataKey="high" stroke="#ff7a45" name="High" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-dashboard-card border-dashboard-card">
              <CardHeader>
                <CardTitle className="text-dashboard-text flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Monthly Overview</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analyticsData.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="incidents" stackId="1" stroke="#8884d8" fill="#8884d8" name="Incidents" />
                    <Area type="monotone" dataKey="resolved" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Resolved" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-dashboard-card border-dashboard-card">
              <CardHeader>
                <CardTitle className="text-dashboard-text flex items-center space-x-2">
                  <PieChartIcon className="h-5 w-5" />
                  <span>Incident Types</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData.incidentByType}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, percentage }) => `${type}: ${percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {analyticsData.incidentByType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-dashboard-card border-dashboard-card">
              <CardHeader>
                <CardTitle className="text-dashboard-text flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span>Priority Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData.incidentByPriority}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="priority" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card className="bg-dashboard-card border-dashboard-card">
            <CardHeader>
              <CardTitle className="text-dashboard-text flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Response Time Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={analyticsData.responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="avgTime" fill="#8884d8" name="Avg Response Time (min)" />
                  <Bar dataKey="target" fill="#82ca9d" name="Target Time (min)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-6">
          <Card className="bg-dashboard-card border-dashboard-card">
            <CardHeader>
              <CardTitle className="text-dashboard-text flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>High-Risk Zone Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.riskZones.map((zone, index) => (
                  <div key={index} className="p-4 rounded-lg bg-dashboard-bg/50 border border-dashboard-card">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-dashboard-text">{zone.zone}</h3>
                        <p className="text-sm text-dashboard-muted">
                          {zone.incidents} incidents reported
                        </p>
                        <p className="text-xs text-dashboard-muted">
                          Coordinates: {zone.lat.toFixed(4)}, {zone.lng.toFixed(4)}
                        </p>
                      </div>
                      <div className="text-right space-y-2">
                        <Badge className={getRiskLevelColor(zone.riskLevel)}>
                          {zone.riskLevel} Risk
                        </Badge>
                        <div className="text-sm text-dashboard-text">
                          {((zone.incidents / totalIncidents) * 100).toFixed(1)}% of total
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};