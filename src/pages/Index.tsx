import { useState } from "react";
import { AppLayout } from "@/components/Layout/AppLayout";
import { TouristHome } from "@/components/Tourist/TouristHome";
import { AdminDashboard } from "@/components/Admin/AdminDashboard";
import { AuthForm } from "@/components/Auth/AuthForm";
import { DatabaseSetup } from "@/components/Database/DatabaseSetup";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InfoIcon, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const { user, loading, profile } = useAuth();
  const [showSupabaseInfo, setShowSupabaseInfo] = useState(true);
  const [showDatabaseSetup, setShowDatabaseSetup] = useState(false);
  const [userRole, setUserRole] = useState<"tourist" | "admin">((profile?.role as "tourist" | "admin") || "tourist");

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show auth form if not authenticated
  if (!user) {
    return <AuthForm />;
  }

  // Show database setup if needed (you can remove this after initial setup)
  if (showDatabaseSetup) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <DatabaseSetup />
          <Button 
            variant="outline" 
            className="w-full mt-4" 
            onClick={() => setShowDatabaseSetup(false)}
          >
            Skip for now
          </Button>
        </div>
      </div>
    );
  }

  const handleRoleChange = async (newRole: "tourist" | "admin") => {
    setUserRole(newRole);
    // You can also update the profile in the database if needed
    // await updateProfile({ role: newRole });
  };

  return (
    <div className="min-h-screen">
      {/* Success notice */}
      {showSupabaseInfo && (
        <Alert className="m-4 border-green-500 bg-green-50">
          <InfoIcon className="h-4 w-4 text-green-600" />
          <AlertDescription className="flex items-center justify-between">
            <span className="text-green-800">
              <strong>✅ Backend Connected:</strong> Full functionality enabled - authentication, real-time incident management, and database storage are now active.
            </span>
            <div className="flex items-center space-x-2 ml-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowDatabaseSetup(true)}
                className="text-green-700 hover:text-green-800"
              >
                Setup Database
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowSupabaseInfo(false)}
                className="text-green-700 hover:text-green-800"
              >
                Dismiss
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <AppLayout userRole={userRole} onRoleChange={handleRoleChange}>
        {userRole === "tourist" ? <TouristHome /> : <AdminDashboard />}
      </AppLayout>
    </div>
  );
};

export default Index;