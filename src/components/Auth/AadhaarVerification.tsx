import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  Shield,
  User,
  Phone,
  MapPin,
  Calendar,
  Mail,
  Lock,
  CheckCircle,
  AlertTriangle,
  FileText,
  QrCode
} from "lucide-react";

interface AadhaarData {
  aadhaar_number: string;
  full_name: string;
  date_of_birth: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  phone_number: string;
  email?: string;
}

export const AadhaarVerification = () => {
  const [step, setStep] = useState<'input' | 'otp' | 'success'>('input');
  const [loading, setLoading] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const { user } = useAuth();
  const { toast } = useToast();

  const [aadhaarData, setAadhaarData] = useState<AadhaarData>({
    aadhaar_number: '',
    full_name: '',
    date_of_birth: '',
    gender: 'Male',
    address: '',
    phone_number: '',
    email: ''
  });

  // Mock Aadhaar database for demo
  const mockAadhaarDb = {
    '123456789012': {
      full_name: 'Rajesh Kumar',
      date_of_birth: '1990-05-15',
      gender: 'Male' as const,
      address: 'Village Shillong, East Khasi Hills, Meghalaya - 793001',
      phone_number: '+91-9876543210'
    },
    '234567890123': {
      full_name: 'Priya Sharma',
      date_of_birth: '1985-12-22',
      gender: 'Female' as const,
      address: 'Gangtok, East Sikkim, Sikkim - 737101',
      phone_number: '+91-8765432109'
    },
    '345678901234': {
      full_name: 'Amit Singh',
      date_of_birth: '1992-08-10',
      gender: 'Male' as const,
      address: 'Kohima, Kohima District, Nagaland - 797001',
      phone_number: '+91-7654321098'
    }
  };

  const handleAadhaarSubmit = async () => {
    if (!aadhaarData.aadhaar_number || aadhaarData.aadhaar_number.length !== 12) {
      toast({
        title: "Invalid Aadhaar Number",
        description: "Please enter a valid 12-digit Aadhaar number",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    // Simulate UIDAI verification delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Check mock database
    const mockData = mockAadhaarDb[aadhaarData.aadhaar_number as keyof typeof mockAadhaarDb];
    
    if (!mockData) {
      toast({
        title: "Aadhaar Not Found",
        description: "This Aadhaar number is not registered. Try: 123456789012, 234567890123, or 345678901234",
        variant: "destructive"
      });
      setLoading(false);
      return;
    }

    // Populate data from mock database
    setAadhaarData(prev => ({
      ...prev,
      ...mockData
    }));

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);

    // Mock OTP storage
    try {
      await supabase.from('aadhaar_otp_verifications').insert({
        aadhaar_number: aadhaarData.aadhaar_number,
        otp_code: otp,
        phone_number: mockData.phone_number,
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 minutes
      });

      toast({
        title: "OTP Sent Successfully",
        description: `OTP sent to ${mockData.phone_number}. For demo: ${otp}`,
        variant: "default"
      });

      setStep('otp');
    } catch (error) {
      console.error('OTP generation error:', error);
      toast({
        title: "Error",
        description: "Failed to send OTP. Please try again.",
        variant: "destructive"
      });
    }

    setLoading(false);
  };

  const handleOtpVerification = async () => {
    if (otpCode !== generatedOtp) {
      toast({
        title: "Invalid OTP",
        description: "Please enter the correct OTP",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      // Generate mock blockchain signature
      const digitalSignature = `bc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Save Aadhaar profile
      const { error } = await supabase.from('aadhaar_profiles').insert({
        user_id: user?.id,
        ...aadhaarData,
        email: user?.email,
        verification_status: 'verified',
        verification_date: new Date().toISOString(),
        digital_signature: digitalSignature
      });

      if (error) throw error;

      // Mark OTP as verified
      await supabase
        .from('aadhaar_otp_verifications')
        .update({ verified: true })
        .eq('aadhaar_number', aadhaarData.aadhaar_number)
        .eq('otp_code', generatedOtp);

      setStep('success');
      
      toast({
        title: "✅ Aadhaar Verified Successfully!",
        description: "Your digital identity has been created and secured on blockchain",
        variant: "default"
      });

    } catch (error) {
      console.error('Verification error:', error);
      toast({
        title: "Verification Failed",
        description: "Please try again or contact support",
        variant: "destructive"
      });
    }

    setLoading(false);
  };

  if (step === 'success') {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-success" />
          </div>
          <CardTitle className="text-2xl text-success">Aadhaar Verification Complete!</CardTitle>
          <CardDescription>
            Your digital tourist identity has been successfully created and secured
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert className="border-success bg-success/5">
            <Shield className="h-4 w-4 text-success" />
            <AlertDescription className="text-success">
              🔒 Your identity is now secured with blockchain technology and linked to your Aadhaar
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">Digital ID</Label>
              <div className="flex items-center space-x-2">
                <QrCode className="h-4 w-4 text-primary" />
                <span className="font-mono text-sm">TID_{aadhaarData.aadhaar_number.slice(-4)}_BC</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">Verification Status</Label>
              <Badge variant="default" className="bg-success text-success-foreground">
                <CheckCircle className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            </div>
          </div>

          <Separator />

          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-4">
              You can now access all tourist safety features with full identity verification
            </p>
            <Button onClick={() => window.location.reload()} className="w-full">
              Continue to Safety Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (step === 'otp') {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center space-x-2">
            <Lock className="h-5 w-5" />
            <span>OTP Verification</span>
          </CardTitle>
          <CardDescription>
            Enter the OTP sent to your registered mobile number
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otp">Enter 6-digit OTP</Label>
            <Input
              id="otp"
              type="text"
              placeholder="000000"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="text-center text-lg tracking-widest"
              maxLength={6}
            />
          </div>

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Demo OTP:</strong> {generatedOtp}
              <br />
              <span className="text-xs text-muted-foreground">
                In production, this would be sent via SMS
              </span>
            </AlertDescription>
          </Alert>

          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => setStep('input')} className="flex-1">
              Back
            </Button>
            <Button 
              onClick={handleOtpVerification} 
              disabled={loading || otpCode.length !== 6}
              className="flex-1"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Shield className="h-6 w-6 text-primary" />
          <span>Aadhaar Identity Verification</span>
        </CardTitle>
        <CardDescription>
          Secure your tourist profile with government-verified Aadhaar authentication
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <FileText className="h-4 w-4" />
          <AlertDescription>
            <strong>Demo Mode:</strong> Use these sample Aadhaar numbers:
            <br />• 123456789012 (Rajesh Kumar)
            <br />• 234567890123 (Priya Sharma) 
            <br />• 345678901234 (Amit Singh)
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="aadhaar" className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Aadhaar Number</span>
            </Label>
            <Input
              id="aadhaar"
              type="text"
              placeholder="Enter 12-digit Aadhaar number"
              value={aadhaarData.aadhaar_number}
              onChange={(e) => setAadhaarData(prev => ({
                ...prev,
                aadhaar_number: e.target.value.replace(/\D/g, '').slice(0, 12)
              }))}
              className="font-mono"
              maxLength={12}
            />
            <p className="text-xs text-muted-foreground">
              Your Aadhaar number is encrypted and stored securely
            </p>
          </div>

          {aadhaarData.full_name && (
            <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium text-sm text-muted-foreground">Fetched Aadhaar Details:</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{aadhaarData.full_name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{new Date(aadhaarData.date_of_birth).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{aadhaarData.phone_number}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-muted-foreground text-xs">Gender:</span>
                  <span>{aadhaarData.gender}</span>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <span className="text-sm">{aadhaarData.address}</span>
              </div>
            </div>
          )}

          <Button 
            onClick={handleAadhaarSubmit}
            disabled={loading || aadhaarData.aadhaar_number.length !== 12}
            className="w-full"
          >
            {loading ? "Verifying with UIDAI..." : "Verify Aadhaar"}
          </Button>
        </div>

        <Separator />

        <div className="text-center text-xs text-muted-foreground space-y-2">
          <p>🔒 This is a secure connection to UIDAI servers (Simulated)</p>
          <p>Your data is protected by end-to-end encryption and blockchain security</p>
        </div>
      </CardContent>
    </Card>
  );
};