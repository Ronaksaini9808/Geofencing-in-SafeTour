import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageCircle, Send, Phone, Shield, Bot, User, AlertTriangle, Clock, Globe, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot' | 'agent';
  message: string;
  time: string;
  language?: string;
}

export const EmergencyChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState('english');
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickActions = [
    { label: 'SOS Emergency', value: 'SOS - I need immediate help!', type: 'emergency' },
    { label: 'Share Location', value: 'LOCATION - Please track my location', type: 'location' },
    { label: 'Medical Help', value: 'I need medical assistance', type: 'medical' },
    { label: 'Lost/Confused', value: 'I am lost and need directions', type: 'help' },
  ];

  const quickActionsHindi = [
    { label: 'आपातकाल SOS', value: 'SOS - मुझे तुरंत मदद चाहिए!', type: 'emergency' },
    { label: 'स्थान साझा करें', value: 'LOCATION - कृपया मेरे स्थान को ट्रैक करें', type: 'location' },
    { label: 'चिकित्सा सहायता', value: 'मुझे चिकित्सा सहायता चाहिए', type: 'medical' },
    { label: 'खो गया', value: 'मैं खो गया हूँ और दिशा चाहिए', type: 'help' },
  ];

  useEffect(() => {
    // Initial welcome messages
    const welcomeMessages = [
      {
        id: '1',
        sender: 'bot',
        message: language === 'hindi' 
          ? 'नमस्ते! मैं आपका आपातकालीन सहायक हूँ। मैं आपकी मदद कर सकता हूँ।'
          : "Hello! I'm your Emergency Safety Assistant. I can help you.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: '2',
        sender: 'bot',
        message: language === 'hindi' 
          ? 'Type "SOS" for immediate emergency help, "LOCATION" to share your position.'
          : 'Type "SOS" for immediate emergency help, "LOCATION" to share your position.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
    setMessages(welcomeMessages);
  }, [language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (messageText?: string) => {
    const messageToSend = messageText || newMessage;
    if (!messageToSend.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: messageToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    try {
      // Timeout of 10 seconds
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timed out')), 10000)
      );

      const invokePromise = supabase.functions.invoke('ai-chatbot', {
        body: {
          message: messageToSend,
          language: language === 'hindi' ? 'hi' : 'en'
        }
      });

      const response = await Promise.race([invokePromise, timeout]);

      let botText = '';
      if (response && 'data' in response) {
        botText = response.data?.response || "I couldn't get a proper response from AI.";
      } else {
        botText = "I couldn't get a proper response from AI.";
      }

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        message: botText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language
      };

      setMessages(prev => [...prev, botMessage]);

      toast({
        title: 'Message sent',
        description: 'AI assistant responded successfully'
      });

    } catch (error: any) {
      console.error('Chat error:', error);

      const fallbackMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        message: language === 'hindi'
          ? 'क्षमा करें, मैं अभी प्रतिक्रिया नहीं दे पा रहा हूँ। कृपया पुनः प्रयास करें।'
          : "Sorry, I couldn’t respond right now. Please try again.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language
      };

      setMessages(prev => [...prev, fallbackMessage]);

      toast({
        title: 'Error',
        description: error.message || 'Failed to send message',
        variant: 'destructive'
      });
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Emergency Safety Chat</h2>
          <p className="text-muted-foreground">24/7 multilingual emergency assistance</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant={language === 'english' ? 'default' : 'outline'} size="sm" onClick={() => setLanguage('english')}>
            <Globe className="h-4 w-4 mr-2" /> English
          </Button>
          <Button variant={language === 'hindi' ? 'default' : 'outline'} size="sm" onClick={() => setLanguage('hindi')}>
            <Globe className="h-4 w-4 mr-2" /> हिंदी
          </Button>
        </div>
      </div>

      <Card className="h-96">
        <CardContent className="p-0">
          <div className="h-full overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex space-x-2 max-w-xs ${message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className={message.sender === 'user' ? 'bg-primary/10' : 'bg-success/10'}>
                      {message.sender === 'user' ? <User className="h-4 w-4 text-primary" /> : <Bot className="h-4 w-4 text-success" />}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className={`rounded-lg px-3 py-2 ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      <p className="text-sm">{message.message}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {message.time}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start space-x-2">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-success/10"><Bot className="h-4 w-4 text-success" /></AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg px-3 py-2 flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{language === 'hindi' ? 'जवाब दिया जा रहा है...' : 'Responding...'}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </CardContent>
      </Card>

      <div className="flex space-x-2">
        <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} 
          placeholder={language === 'hindi' ? 'अपना संदेश टाइप करें...' : 'Type your message...'} 
          className="flex-1" disabled={isTyping} 
        />
        <Button onClick={() => handleSendMessage()} disabled={isTyping || !newMessage.trim()}>
          {isTyping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(language === 'hindi' ? quickActionsHindi : quickActions).map((action, index) => (
          <Button key={index} variant={action.type === 'emergency' ? 'emergency' : 'outline'} onClick={() => handleSendMessage(action.value)}>
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
};
