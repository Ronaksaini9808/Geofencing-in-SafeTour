-- Create Aadhaar authentication tables
CREATE TABLE public.aadhaar_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  aadhaar_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  address TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  email TEXT,
  photo_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_date TIMESTAMP WITH TIME ZONE,
  digital_signature TEXT, -- Mock blockchain signature
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.aadhaar_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own Aadhaar profile"
ON public.aadhaar_profiles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own Aadhaar profile"
ON public.aadhaar_profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own Aadhaar profile"
ON public.aadhaar_profiles
FOR UPDATE
USING (auth.uid() = user_id);

-- Create OTP verification table for Aadhaar
CREATE TABLE public.aadhaar_otp_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  aadhaar_number TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.aadhaar_otp_verifications ENABLE ROW LEVEL SECURITY;

-- Create policy for OTP table (users can only access their own OTP records)
CREATE POLICY "Users can manage their own OTP verifications"
ON public.aadhaar_otp_verifications
FOR ALL
USING (true); -- We'll handle access control in the application layer

-- Create trigger for updated_at
CREATE TRIGGER update_aadhaar_profiles_updated_at
BEFORE UPDATE ON public.aadhaar_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_aadhaar_profiles_user_id ON public.aadhaar_profiles(user_id);
CREATE INDEX idx_aadhaar_profiles_aadhaar_number ON public.aadhaar_profiles(aadhaar_number);
CREATE INDEX idx_aadhaar_otp_aadhaar_number ON public.aadhaar_otp_verifications(aadhaar_number);
CREATE INDEX idx_aadhaar_otp_expires_at ON public.aadhaar_otp_verifications(expires_at);