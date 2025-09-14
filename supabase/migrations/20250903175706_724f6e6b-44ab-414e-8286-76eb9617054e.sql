-- Create chat_interactions table for AI chatbot
CREATE TABLE public.chat_interactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  message text NOT NULL,
  response text NOT NULL,
  language text NOT NULL DEFAULT 'en',
  incident_data jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.chat_interactions ENABLE ROW LEVEL SECURITY;

-- Create policies for chat interactions
CREATE POLICY "Users can view their own chat interactions"
ON public.chat_interactions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own chat interactions"
ON public.chat_interactions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admins can view all chat interactions for support
CREATE POLICY "Admins can view all chat interactions"
ON public.chat_interactions
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM profiles
  WHERE profiles.id = auth.uid()
  AND profiles.role = 'admin'
));

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_chat_interactions_updated_at
BEFORE UPDATE ON public.chat_interactions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();