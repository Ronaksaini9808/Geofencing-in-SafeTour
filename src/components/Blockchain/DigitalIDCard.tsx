import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { useAadhaar } from "@/hooks/useAadhaar";
import { AadhaarVerification } from "@/components/Auth/AadhaarVerification";
import {
  Shield,
  User,
  CreditCard,
  QrCode,
  Lock,
  CheckCircle,
  AlertTriangle,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Copy
} from "lucide-react";

export const DigitalIDCard = () => {
  const { profile } = useAuth();
  const { aadhaarProfile, loading, isAadhaarVerified, getDigitalId, getVerificationBadge } = useAadhaar();
  const [showVerification, setShowVerification] = useState(false);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-20 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isAadhaarVerified() && !showVerification) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Digital Tourist ID</span>
          </CardTitle>
          <CardDescription>
            Secure your identity with Aadhaar-verified blockchain credentials
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-warning bg-warning/5">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <AlertDescription className="text-warning">
              <strong>Identity Verification Required</strong>
              <br />
              Complete Aadhaar verification to access all safety features
            </AlertDescription>
          </Alert>

          <div className="text-center space-y-4">
            <div className="mx-auto w-20 h-20 bg-muted rounded-full flex items-center justify-center">
              <CreditCard className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">
              Your digital ID will be generated after successful Aadhaar verification
            </p>
            <Button onClick={() => setShowVerification(true)} className="w-full">
              <Shield className="h-4 w-4 mr-2" />
              Verify with Aadhaar
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (showVerification) {
    return <AadhaarVerification />;
  }

  const verificationBadge = getVerificationBadge();
  const digitalId = getDigitalId();

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    // Toast would be called here
  };

  return (
    <div className="space-y-6">
      {/* Digital ID Card */}
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5"></div>
        <CardHeader className="relative">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-primary" />
              <span>Digital Tourist ID</span>
            </CardTitle>
            <Badge {...verificationBadge}>
              <CheckCircle className="h-3 w-3 mr-1" />
              {verificationBadge.text}
            </Badge>
          </div>
          <CardDescription>
            Blockchain-secured identity for tourist safety
          </CardDescription>
        </CardHeader>
        
        <CardContent className="relative space-y-6">
          {/* ID Card Display */}
          <div className="bg-gradient-to-r from-primary to-accent p-6 rounded-lg text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 opacity-10">
              <QrCode className="h-32 w-32" />
            </div>
            
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Shield className="h-6 w-6" />
                  <span className="font-bold text-lg">TOURIST SAFETY ID</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Lock className="h-4 w-4" />
                  <span className="text-xs">BLOCKCHAIN SECURED</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs opacity-80">DIGITAL ID</p>
                    <div className="flex items-center space-x-2">
                      <p className="font-mono text-lg font-bold">{digitalId}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyToClipboard(digitalId || '', 'Digital ID')}
                        className="text-white hover:bg-white/20"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs opacity-80">NAME</p>
                    <p className="font-medium">{aadhaarProfile?.full_name}</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-80">VALID UNTIL</p>
                    <p className="font-medium">
                      {new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-center">
                  <div className="w-20 h-20 bg-white/20 rounded-lg flex items-center justify-center mb-2">
                    <User className="h-10 w-10 text-white" />
                  </div>
                  <div className="text-center">
                    <QrCode className="h-8 w-8 mx-auto mb-1" />
                    <p className="text-xs opacity-80">QR Code</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Detailed Information */}
          <div className="space-y-4">
            <h4 className="font-medium flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Identity Details</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Date of Birth</p>
                    <p className="font-medium">
                      {aadhaarProfile?.date_of_birth ? 
                        new Date(aadhaarProfile.date_of_birth).toLocaleDateString() : 
                        'Not provided'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone Number</p>
                    <p className="font-medium">{aadhaarProfile?.phone_number}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="font-medium">{profile?.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Verification Date</p>
                    <p className="font-medium">
                      {aadhaarProfile?.verification_date ? 
                        new Date(aadhaarProfile.verification_date).toLocaleDateString() : 
                        'Not verified'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {aadhaarProfile?.address && (
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="font-medium text-sm">{aadhaarProfile.address}</p>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Blockchain Security Info */}
          <div className="space-y-2">
            <h4 className="font-medium flex items-center space-x-2">
              <Lock className="h-4 w-4" />
              <span>Blockchain Security</span>
            </h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>🔒 Identity secured with blockchain technology</p>
              <p>📜 Tamper-proof incident and travel logs</p>
              <p>🔐 End-to-end encrypted data storage</p>
              {aadhaarProfile?.digital_signature && (
                <div className="flex items-center space-x-2">
                  <p className="font-mono text-xs break-all">
                    Signature: {aadhaarProfile.digital_signature.slice(0, 32)}...
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopyToClipboard(aadhaarProfile.digital_signature || '', 'Blockchain Signature')}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};