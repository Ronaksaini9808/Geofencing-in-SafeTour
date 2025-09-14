import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useIncidents } from '@/hooks/useIncidents';
import { useLocation } from '@/hooks/useLocation';
import { MessageCircle, Send, Bot, User, Globe, AlertTriangle, Loader2 } from 'lucide-react';

interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  message: string;
  timestamp: Date;
  language?: string;
  incident_data?: any;
}

export const MultilingualChatbot = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const [showIncidentCreation, setShowIncidentCreation] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const { createIncident } = useIncidents();
  const { currentLocation, reverseGeocode } = useLocation();

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
  ];

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const welcomeMessages = {
      en: "Hello! I'm your AI safety assistant. How can I help you today?",
      hi: "नमस्ते! मैं आपका AI सुरक्षा सहायक हूं। मैं आपकी कैसे मदद कर सकता हूं?"
    };

    setMessages([{
      id: '1',
      type: 'bot',
      message: welcomeMessages[selectedLanguage] || welcomeMessages.en,
      timestamp: new Date(),
      language: selectedLanguage
    }]);
  }, [selectedLanguage]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: inputMessage,
      timestamp: new Date(),
      language: selectedLanguage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Call your deployed Supabase function via HTTP
      const res = await fetch(
        'https://psnshypeiwovrnelnpdz.functions.supabase.co/ai-chatbot',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify({
            message: inputMessage,
            language: selectedLanguage,
            userId: user?.id
          })
        }
      );

      const data = await res.json();

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        message: data.response,
        timestamp: new Date(),
        language: selectedLanguage,
        incident_data: data.incident_data
      };

      setMessages(prev => [...prev, botMessage]);

      if (data.incident_data?.confidence > 0.7) {
        setShowIncidentCreation(data.incident_data);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          type: 'bot',
          message: selectedLanguage === 'hi'
            ? 'क्षमा करें, मुझे जवाब देने में समस्या हुई।'
            : "Sorry, I couldn’t respond right now. Please try again.",
          timestamp: new Date(),
          language: selectedLanguage
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateIncident = async () => {
    if (!showIncidentCreation || !currentLocation) return;

    try {
      const address = await reverseGeocode(currentLocation.lat, currentLocation.lng);

      await createIncident({
        title: showIncidentCreation.title,
        description: showIncidentCreation.description,
        type: showIncidentCreation.type,
        priority: showIncidentCreation.priority,
        location: {
          lat: currentLocation.lat,
          lng: currentLocation.lng,
          address
        },
        status: 'active',
        resolved_at: null,
        resolved_by: null
      });

      setShowIncidentCreation(null);

      toast({ title: "Incident Created", description: "Emergency services notified" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to create incident report", variant: "destructive" });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickMessages = {
    en: [
      "I need help, there's an emergency",
      "I'm lost and need directions",
      "I think I'm being followed",
      "I lost my belongings",
      "Is this area safe?",
    ],
    hi: [
      "मुझे मदद चाहिए, यहाँ आपातकाल है",
      "मैं खो गया हूँ और मुझे दिशा चाहिए",
      "मुझे लगता है कि कोई मेरा पीछा कर रहा है",
      "मैंने अपना सामान खो दिया है",
      "क्या यह क्षेत्र सुरक्षित है?",
    ]
  };

  return (
    <div className="space-y-4">
      {/* Language Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Globe className="h-5 w-5 text-muted-foreground" />
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {languages.map(lang => (
                <SelectItem key={lang.code} value={lang.code}>
                  <span className="flex items-center space-x-2">{lang.flag}<span>{lang.name}</span></span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Badge variant="outline" className="flex items-center space-x-1">
          <MessageCircle className="h-3 w-3" /><span>AI Assistant</span>
        </Badge>
      </div>

      {/* Incident Alert */}
      {showIncidentCreation && (
        <Alert className="border-emergency bg-emergency/5">
          <AlertTriangle className="h-4 w-4 text-emergency" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-emergency">{selectedLanguage === 'hi' ? 'घटना का पता लगाया गया' : 'Incident Detected'}</p>
                <p className="text-sm">{selectedLanguage === 'hi' ? 'क्या आप एक आधिकारिक घटना रिपोर्ट बनाना चाहते हैं?' : 'Would you like to create an official incident report?'}</p>
              </div>
              <div className="space-x-2">
                <Button size="sm" onClick={() => setShowIncidentCreation(null)} variant="outline">
                  {selectedLanguage === 'hi' ? 'रद्द करें' : 'Cancel'}
                </Button>
                <Button size="sm" onClick={handleCreateIncident} className="bg-emergency text-emergency-foreground">
                  {selectedLanguage === 'hi' ? 'रिपोर्ट बनाएं' : 'Create Report'}
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Chat Messages */}
      <Card className="h-96">
        <CardContent className="p-0">
          <div className="h-full overflow-y-auto p-4 space-y-4">
            {messages.map(message => (
              <div key={message.id} className={`flex items-start space-x-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                {message.type === 'bot' && <div className="p-2 rounded-full bg-primary/10"><Bot className="h-4 w-4 text-primary" /></div>}
                <div className={`max-w-[80%] p-3 rounded-lg ${message.type === 'user' ? 'bg-primary text-primary-foreground ml-auto' : 'bg-muted'}`}>
                  <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs opacity-70">{message.timestamp.toLocaleTimeString()}</span>
                    {message.incident_data && <Badge variant="destructive" className="text-xs">{selectedLanguage === 'hi' ? 'घटना पता लगी' : 'Incident Detected'}</Badge>}
                  </div>
                </div>
                {message.type === 'user' && <div className="p-2 rounded-full bg-muted"><User className="h-4 w-4 text-muted-foreground" /></div>}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-full bg-primary/10"><Bot className="h-4 w-4 text-primary" /></div>
                <div className="bg-muted p-3 rounded-lg flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">{selectedLanguage === 'hi' ? 'जवाब दिया जा रहा है...' : 'Responding...'}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </CardContent>
      </Card>

      {/* Quick Messages */}
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{selectedLanguage === 'hi' ? 'त्वरित संदेश:' : 'Quick messages:'}</p>
        <div className="flex flex-wrap gap-2">
          {quickMessages[selectedLanguage]?.map((msg, i) => (
            <Button key={i} variant="outline" size="sm" onClick={() => setInputMessage(msg)} className="text-xs">{msg}</Button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="flex items-center space-x-2">
        <Input
          value={inputMessage}
          onChange={e => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={selectedLanguage === 'hi' ? 'अपना संदेश टाइप करें...' : 'Type your message...'}
          disabled={isLoading}
          className="flex-1"
        />
        <Button onClick={handleSendMessage} disabled={isLoading || !inputMessage.trim()}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
};
