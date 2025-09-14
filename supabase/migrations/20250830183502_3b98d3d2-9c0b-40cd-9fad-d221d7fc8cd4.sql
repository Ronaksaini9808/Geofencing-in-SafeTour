-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('tourist', 'admin')) DEFAULT 'tourist',
  phone TEXT,
  digital_id TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Create incidents table
CREATE TABLE public.incidents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tourist_id UUID NOT NULL REFERENCES public.profiles(id),
  type TEXT NOT NULL CHECK (type IN ('sos', 'report', 'geo_fence_violation')),
  title TEXT NOT NULL,
  description TEXT,
  location JSONB NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'in_progress', 'resolved')) DEFAULT 'active',
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID REFERENCES public.profiles(id)
);

-- Enable RLS for incidents
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

-- Create policies for incidents
CREATE POLICY "Tourists can view their own incidents" 
ON public.incidents 
FOR SELECT 
USING (auth.uid() = tourist_id);

CREATE POLICY "Admins can view all incidents" 
ON public.incidents 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Users can create incidents" 
ON public.incidents 
FOR INSERT 
WITH CHECK (auth.uid() = tourist_id);

CREATE POLICY "Admins can update incidents" 
ON public.incidents 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Create tourist_locations table
CREATE TABLE public.tourist_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tourist_id UUID NOT NULL REFERENCES public.profiles(id),
  location JSONB NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for tourist_locations
ALTER TABLE public.tourist_locations ENABLE ROW LEVEL SECURITY;

-- Create policies for tourist_locations
CREATE POLICY "Users can view their own locations" 
ON public.tourist_locations 
FOR SELECT 
USING (auth.uid() = tourist_id);

CREATE POLICY "Users can insert their own locations" 
ON public.tourist_locations 
FOR INSERT 
WITH CHECK (auth.uid() = tourist_id);

CREATE POLICY "Admins can view all locations" 
ON public.tourist_locations 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Create unsafe_zones table
CREATE TABLE public.unsafe_zones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  coordinates JSONB NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for unsafe_zones
ALTER TABLE public.unsafe_zones ENABLE ROW LEVEL SECURITY;

-- Create policy for unsafe_zones (readable by all authenticated users)
CREATE POLICY "Authenticated users can view unsafe zones" 
ON public.unsafe_zones 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_incidents_updated_at
  BEFORE UPDATE ON public.incidents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();