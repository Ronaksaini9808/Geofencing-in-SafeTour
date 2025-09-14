import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

interface AadhaarProfile {
  id: string;
  user_id: string;
  aadhaar_number: string;
  full_name: string;
  date_of_birth: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  phone_number: string;
  email?: string;
  photo_url?: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  verification_date?: string;
  digital_signature?: string;
  created_at: string;
  updated_at: string;
}

export const useAadhaar = () => {
  const [aadhaarProfile, setAadhaarProfile] = useState<AadhaarProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchAadhaarProfile = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('aadhaar_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching Aadhaar profile:', error);
        toast({
          title: "Error",
          description: "Failed to fetch Aadhaar profile",
          variant: "destructive"
        });
        return;
      }

      setAadhaarProfile(data as AadhaarProfile | null);
    } catch (error) {
      console.error('Unexpected error:', error);
    } finally {
      setLoading(false);
    }
  };

  const isAadhaarVerified = () => {
    return aadhaarProfile?.verification_status === 'verified';
  };

  const getDigitalId = () => {
    if (!aadhaarProfile) return null;
    return `TID_${aadhaarProfile.aadhaar_number.slice(-4)}_BC`;
  };

  const getVerificationBadge = () => {
    if (!aadhaarProfile) return { text: 'Not Verified', variant: 'destructive' as const };
    
    switch (aadhaarProfile.verification_status) {
      case 'verified':
        return { text: 'Aadhaar Verified', variant: 'default' as const };
      case 'pending':
        return { text: 'Verification Pending', variant: 'secondary' as const };
      case 'rejected':
        return { text: 'Verification Failed', variant: 'destructive' as const };
      default:
        return { text: 'Unknown Status', variant: 'secondary' as const };
    }
  };

  const generateSecureHash = (data: string) => {
    // Mock blockchain hash generation
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `BC_${timestamp}_${random}_${data.slice(-4)}`;
  };

  const verifyDigitalSignature = (signature: string) => {
    // Mock signature verification
    return signature?.startsWith('bc_') || signature?.startsWith('BC_');
  };

  const updateAadhaarProfile = async (updates: Partial<AadhaarProfile>) => {
    if (!user || !aadhaarProfile) return;

    try {
      const { error } = await supabase
        .from('aadhaar_profiles')
        .update(updates)
        .eq('user_id', user.id);

      if (error) throw error;

      setAadhaarProfile(prev => prev ? { ...prev, ...updates } : null);
      
      toast({
        title: "Profile Updated",
        description: "Your Aadhaar profile has been updated successfully",
        variant: "default"
      });

    } catch (error) {
      console.error('Update error:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update Aadhaar profile",
        variant: "destructive"
      });
    }
  };

  // Check for existing OTP verifications
  const checkOtpStatus = async (aadhaarNumber: string) => {
    try {
      const { data, error } = await supabase
        .from('aadhaar_otp_verifications')
        .select('*')
        .eq('aadhaar_number', aadhaarNumber)
        .eq('verified', true)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;
      return data.length > 0;
    } catch (error) {
      console.error('OTP status check error:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchAadhaarProfile();
  }, [user]);

  // Set up real-time subscription for profile changes
  useEffect(() => {
    if (!user) return;

    const subscription = supabase
      .channel('aadhaar_profile_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'aadhaar_profiles',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('Aadhaar profile change:', payload);
          fetchAadhaarProfile();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  return {
    aadhaarProfile,
    loading,
    isAadhaarVerified,
    getDigitalId,
    getVerificationBadge,
    generateSecureHash,
    verifyDigitalSignature,
    updateAadhaarProfile,
    checkOtpStatus,
    refetch: fetchAadhaarProfile
  };
};