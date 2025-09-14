import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useIncidents } from "@/hooks/useIncidents";
import { useAuth } from "@/hooks/useAuth";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  TrendingUp,
  Users,
  AlertTriangle,
  MapPin,
  Clock,
  Shield,
  Activity
} from "lucide-react";

export const TouristAnalytics = () => {
  const { incidents } = useIncidents();
  const { profile } = useAuth();

  // Generate mock analytics data
  const incidentsByType = [
    { name: 'SOS', count: 15, percentage: 35 },
    { name: 'Report', count: 18, percentage: 42 },
    { name: 'Geo-fence', count: 10, percentage: 23 }
  ];

  const monthlyTrends = [
    { month: 'Jan', incidents: 12, tourists: 180 },
    { month: 'Feb', incidents: 15, tourists: 220 },
    { month: 'Mar', incidents: 8, tourists: 280 },
    { month: 'Apr', incidents: 22, tourists: 350 },
    { month: 'May', incidents: 18, tourists: 420 },
    { month: 'Jun', incidents: 25, tourists: 480 }
  ];

  const riskZones = [
    { name: 'Downtown Market', risk: 'High', incidents: 12 },
    { name: 'Beach Area', risk: 'Medium', incidents: 8 },
    { name: 'Cultural District', risk: 'Low', incidents: 3 },
    { name: 'Shopping Mall', risk: 'Low', incidents: 2 }
  ];

  const COLORS = ['#8B5CF6', '#F59E0B', '#EF4444', '#10B981'];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'text-emergency';
      case 'Medium': return 'text-warning';
      case 'Low': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-dashboard-text">Tourist Safety Analytics</h1>
        <p className="text-dashboard-muted">Comprehensive safety insights and trends</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">1,247</p>
                <p className="text-xs text-dashboard-muted">Total Tourists</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 text-success mr-1" />
                  <span className="text-xs text-success">+12% vs last month</span>
                </div>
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
                <p className="text-2xl font-bold text-dashboard-text">{incidents.length}</p>
                <p className="text-xs text-dashboard-muted">Total Incidents</p>
                <div className="flex items-center mt-1">
                  <span className="text-xs text-warning">-5% vs last month</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Clock className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">2.3</p>
                <p className="text-xs text-dashboard-muted">Avg Response (min)</p>
                <div className="flex items-center mt-1">
                  <span className="text-xs text-success">-30s vs last month</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Shield className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dashboard-text">94%</p>
                <p className="text-xs text-dashboard-muted">Safety Score</p>
                <Progress value={94} className="h-1 mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardHeader>
            <CardTitle className="text-dashboard-text">Monthly Trends</CardTitle>
            <CardDescription className="text-dashboard-muted">
              Tourist registrations vs incidents over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--dashboard-muted))" />
                <XAxis dataKey="month" stroke="hsl(var(--dashboard-text))" />
                <YAxis stroke="hsl(var(--dashboard-text))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--dashboard-card))', 
                    border: '1px solid hsl(var(--dashboard-muted))',
                    color: 'hsl(var(--dashboard-text))'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="tourists" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  name="Tourists"
                />
                <Line 
                  type="monotone" 
                  dataKey="incidents" 
                  stroke="hsl(var(--emergency))" 
                  strokeWidth={2}
                  name="Incidents"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Incident Types */}
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardHeader>
            <CardTitle className="text-dashboard-text">Incident Distribution</CardTitle>
            <CardDescription className="text-dashboard-muted">
              Breakdown by incident type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={incidentsByType}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                  label={({ name, percentage }) => `${name} ${percentage}%`}
                >
                  {incidentsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--dashboard-card))', 
                    border: '1px solid hsl(var(--dashboard-muted))',
                    color: 'hsl(var(--dashboard-text))'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Risk Zones Analysis */}
      <Card className="bg-dashboard-card border-dashboard-card">
        <CardHeader>
          <CardTitle className="text-dashboard-text flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-warning" />
            <span>High-Risk Zone Analysis</span>
          </CardTitle>
          <CardDescription className="text-dashboard-muted">
            Areas with elevated incident rates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {riskZones.map((zone, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-dashboard-bg/50 border border-dashboard-card">
                <div className="flex items-center space-x-4">
                  <div className="p-2 rounded-lg bg-warning/10">
                    <MapPin className="h-4 w-4 text-warning" />
                  </div>
                  <div>
                    <p className="font-medium text-dashboard-text">{zone.name}</p>
                    <p className="text-sm text-dashboard-muted">{zone.incidents} incidents this month</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge className={getRiskColor(zone.risk)}>
                    {zone.risk} Risk
                  </Badge>
                  <Activity className="h-4 w-4 text-dashboard-muted" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Response Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-dashboard-card border-dashboard-card">
          <CardHeader>
            <CardTitle className="text-dashboard-text">Response Time Analysis</CardTitle>
            <CardDescription className="text-dashboard-muted">
              Average response times by incident type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[
                { type: 'SOS', time: 1.2 },
                { type: 'Emergency', time: 2.1 },
                { type: 'Report', time: 4.5 },
                { type: 'Geo-fence', time: 3.2 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--dashboard-muted))" />
                <XAxis dataKey="type" stroke="hsl(var(--dashboard-text))" />
                <YAxis stroke="hsl(var(--dashboard-text))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--dashboard-card))', 
                    border: '1px solid hsl(var(--dashboard-muted))',
                    color: 'hsl(var(--dashboard-text))'
                  }} 
                />
                <Bar dataKey="time" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card border-dashboard-card">
          <CardHeader>
            <CardTitle className="text-dashboard-text">Safety Metrics</CardTitle>
            <CardDescription className="text-dashboard-muted">
              Key performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-dashboard-muted">Incident Resolution Rate</span>
              <div className="flex items-center space-x-2">
                <Progress value={96} className="w-20 h-2" />
                <span className="text-dashboard-text font-medium">96%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dashboard-muted">Tourist Satisfaction</span>
              <div className="flex items-center space-x-2">
                <Progress value={88} className="w-20 h-2" />
                <span className="text-dashboard-text font-medium">88%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dashboard-muted">Emergency Response</span>
              <div className="flex items-center space-x-2">
                <Progress value={94} className="w-20 h-2" />
                <span className="text-dashboard-text font-medium">94%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-dashboard-muted">Prevention Rate</span>
              <div className="flex items-center space-x-2">
                <Progress value={78} className="w-20 h-2" />
                <span className="text-dashboard-text font-medium">78%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};