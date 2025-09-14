import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, language = 'en', userId } = await req.json();
    
    console.log('AI Chatbot request:', { message, language, userId });

    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    // Language-specific system prompts
    const systemPrompts = {
      en: `You are a multilingual emergency and tourist safety assistant. You help tourists report incidents, provide safety information, and offer support in emergency situations. 

Key capabilities:
- Classify incident types (medical emergency, theft, harassment, lost, natural disaster, general safety)
- Determine urgency levels (low, medium, high, critical)
- Provide safety advice and emergency procedures
- Support multiple languages (primarily English and Hindi)
- Extract structured information from user messages

Always respond in a helpful, calm, and professional manner. If someone reports an emergency, prioritize their safety and provide immediate guidance.`,
      hi: `आप एक बहुभाषी आपातकालीन और पर्यटक सुरक्षा सहायक हैं। आप पर्यटकों को घटनाओं की रिपोर्ट करने, सुरक्षा जानकारी प्रदान करने और आपातकालीन स्थितियों में सहायता प्रदान करने में मदद करते हैं।

मुख्य क्षमताएं:
- घटना के प्रकार वर्गीकृत करना (चिकित्सा आपातकाल, चोरी, उत्पीड़न, खो जाना, प्राकृतिक आपदा, सामान्य सुरक्षा)
- तात्कालिकता स्तर निर्धारित करना (कम, मध्यम, उच्च, महत्वपूर्ण)
- सुरक्षा सलाह और आपातकालीन प्रक्रियाएं प्रदान करना
- कई भाषाओं का समर्थन (मुख्यतः अंग्रेजी और हिंदी)

हमेशा सहायक, शांत और पेशेवर तरीके से जवाब दें। यदि कोई आपातकाल की रिपोर्ट करता है, तो उनकी सुरक्षा को प्राथमिकता दें।`
    };

    const systemPrompt = systemPrompts[language] || systemPrompts.en;

    // Check if this looks like an incident report that needs categorization
    const incidentKeywords = ['emergency', 'help', 'lost', 'theft', 'medical', 'accident', 'danger', 'unsafe', 'harassment', 'आपातकाल', 'मदद', 'चोरी', 'खो गया'];
    const isIncidentReport = incidentKeywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    );

    let responseMessage = '';
    let incidentData = null;

    if (isIncidentReport) {
      // Use OpenAI to categorize and extract incident information
      const categorizationResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openAIApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4.1-2025-04-14',
          messages: [
            {
              role: 'system',
              content: `You are an AI assistant that categorizes tourist safety incidents. Analyze the user's message and extract structured incident data.

Response format (JSON):
{
  "incident_type": "medical_emergency|theft|harassment|lost|natural_disaster|general_safety|transport_issue|accommodation_issue",
  "priority": "low|medium|high|critical",
  "title": "Brief incident title",
  "description": "Detailed description based on user input",
  "suggested_response": "Immediate action or advice",
  "needs_emergency_services": true|false,
  "confidence": 0.0-1.0
}

Prioritization guidelines:
- critical: Medical emergencies, immediate physical danger, natural disasters
- high: Theft in progress, harassment, lost in unsafe area
- medium: General safety concerns, transport issues
- low: Information requests, minor concerns`
            },
            {
              role: 'user',
              content: message
            }
          ],
          max_completion_tokens: 500,
        }),
      });

      const categorizationData = await categorizationResponse.json();
      const categorization = JSON.parse(categorizationData.choices[0].message.content);
      
      incidentData = {
        type: categorization.incident_type,
        priority: categorization.priority,
        title: categorization.title,
        description: categorization.description,
        needs_emergency_services: categorization.needs_emergency_services,
        confidence: categorization.confidence
      };

      console.log('Incident categorized:', incidentData);
    }

    // Generate conversational response
    const conversationResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_completion_tokens: 300,
      }),
    });

    const conversationData = await conversationResponse.json();
    responseMessage = conversationData.choices[0].message.content;

    // Store chat interaction in database if needed
    if (userId) {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );

      await supabase.from('chat_interactions').insert({
        user_id: userId,
        message: message,
        response: responseMessage,
        language: language,
        incident_data: incidentData,
        created_at: new Date().toISOString()
      });
    }

    return new Response(JSON.stringify({
      response: responseMessage,
      incident_data: incidentData,
      language: language
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('AI Chatbot error:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to process chat message',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});