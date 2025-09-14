import { SafetyMap } from "./SafetyMap";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Shield, AlertTriangle } from "lucide-react";

export const LiveMapView = () => {
  const [role, setRole] = useState<"tourist" | "admin">("tourist");

  return (
    <div className="space-y-6">
      {/* Header with Role Switch */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {role === "admin" ? "Admin Dashboard" : "Tourist Dashboard"}
          </h1>
        </div>
        <div className="space-x-2">
          <Button
            size="sm"
            variant={role === "tourist" ? "default" : "outline"}
            onClick={() => setRole("tourist")}
          >
            <Users className="h-4 w-4 mr-2" />
            Tourist View
          </Button>
          <Button
            size="sm"
            variant={role === "admin" ? "default" : "outline"}
            onClick={() => setRole("admin")}
          >
            <Shield className="h-4 w-4 mr-2" />
            Admin View
          </Button>
        </div>
      </div>

      {/* Safety Map */}
      <SafetyMap userRole={role} />

      {/* Example Stats / Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Tourists</CardTitle>
          </CardHeader>
          <CardContent>
            <p>125 tourists currently active on the map.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Danger Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>
              <AlertTriangle className="inline h-4 w-4 mr-2 text-warning" />
              3 tourists entered restricted areas in last hour.
            </p>
            <p>
              <AlertTriangle className="inline h-4 w-4 mr-2 text-warning" />
              1 emergency reported near downtown.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Safe Zones</CardTitle>
          </CardHeader>
          <CardContent>
            <p>5 safe zones currently active. Green markers indicate secure locations.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

