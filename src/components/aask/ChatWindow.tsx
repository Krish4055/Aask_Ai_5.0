import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GeminiService } from '@/services/gemini.service';
import './ChatWindow.css';
import { 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  Bot,
  User,
  AlertTriangle,
  Phone,
  Heart
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  emotion?: string;
  isEmergency?: boolean;
  transcription?: string;
}

interface ChatWindowProps {
  currentEmotion: string;
  largeFont: boolean;
  onEmergencyDetected: () => void;
}

export function ChatWindow({ currentEmotion, largeFont, onEmergencyDetected }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Welcome to a safe space for conversation. I'm Aask AI, your mental health companion, and I'm here to listen, understand, and support you through whatever you're experiencing. Whether you're feeling down, anxious, or just need someone to talk to, I'm here without judgment. How are you feeling today?",
      sender: 'ai',
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [emergencyMode, setEmergencyMode] = useState(false);
  
  const geminiService = useRef<GeminiService>(new GeminiService());
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Emergency keywords detection
  const emergencyKeywords = [
    'suicide', 'kill myself', 'end it all', 'hurt myself', 'self harm',
    'want to die', 'no point living', 'better off dead', 'harm myself'
  ];

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setTranscription(transcript);
        
        if (event.results[0].isFinal) {
          setInputValue(transcript);
          setTranscription('');
        }
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const checkForEmergency = (text: string): boolean => {
    const lowerText = text.toLowerCase();
    return emergencyKeywords.some(keyword => lowerText.includes(keyword));
  };

  const generateAIResponse = async (userMessage: string, emotion: string): Promise<string> => {
    const isEmergency = checkForEmergency(userMessage);
    
    if (isEmergency) {
      setEmergencyMode(true);
      onEmergencyDetected();
      return "I'm really concerned about what you've shared. Your life has value and there are people who want to help. Please consider reaching out to a crisis helpline: National Suicide Prevention Lifeline: 988. Would you like me to help you find local emergency resources?";
    }

    // Emotion-aware responses
    if (emotion === 'sad') {
      const sadResponses = [
        "I can hear that you're carrying something heavy right now, and I want you to know that what you're feeling is completely valid. Depression can make everything feel darker than it is. You're not alone in this. Would you like to talk about what's been making you feel this way?",
        "It sounds like you're in a difficult place emotionally. I want you to know that these feelings, as overwhelming as they might seem right now, are temporary. They don't define you or your future. What's one small thing that might bring you even a tiny bit of comfort today?",
        "I hear the pain in what you're sharing. Depression is real, and it's not your fault. You're doing something brave by reaching out. Let's work through this together. What's been the hardest part for you lately?",
        "Thank you for trusting me with how you're feeling. I know it takes courage to be vulnerable. You deserve compassion - especially from yourself. What would help you feel even slightly better right now?",
        "I can sense you're struggling, and I want you to know that's okay. Depression tries to tell us we're alone, but you're not. I'm here, and your feelings matter. What's one thing that used to bring you joy?"
      ];
      return sadResponses[Math.floor(Math.random() * sadResponses.length)];
    }

    if (emotion === 'angry') {
      const angryResponses = [
        "I can sense some frustration in your message. It's completely normal to feel angry sometimes. Would you like to talk about what's causing these feelings?",
        "Anger can be a powerful emotion. Sometimes it's our mind's way of protecting us. What's been triggering these feelings for you?",
        "I hear that you might be feeling upset. Let's work through this together. What would help you feel more at peace right now?"
      ];
      return angryResponses[Math.floor(Math.random() * angryResponses.length)];
    }

    if (emotion === 'happy') {
      const happyResponses = [
        "It's wonderful to hear from you when you're feeling positive! What's been bringing you joy lately?",
        "I love your positive energy! Happiness can be such a powerful force. What's been going well in your life?",
        "Your good mood is contagious! It's great to connect when you're feeling upbeat. How can we maintain this positive momentum?"
      ];
      return happyResponses[Math.floor(Math.random() * happyResponses.length)];
    }

    // Default responses
    const defaultResponses = [
      "Thank you for sharing that with me. I'm here to listen and support you. How are you feeling about everything right now?",
      "I appreciate you opening up. It takes courage to share your thoughts and feelings. What would be most helpful for you today?",
      "I'm glad you're here and talking with me. Your mental health matters. What's on your mind that you'd like to explore together?"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date(),
      emotion: currentEmotion,
      isEmergency: checkForEmergency(inputValue)
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      let aiResponseContent;
      
      if (userMessage.isEmergency) {
        // Use local emergency response for immediate help
        aiResponseContent = await generateAIResponse(inputValue, currentEmotion);
      } else {
        // Use Gemini for normal responses
        aiResponseContent = await geminiService.current.getEmotionalResponse(
          currentEmotion,
          inputValue
        );
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: aiResponseContent,
        sender: 'ai',
        timestamp: new Date(),
        isEmergency: userMessage.isEmergency
      };

      setMessages(prev => [...prev, aiResponse]);

      // Text-to-speech for AI responses
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(aiResponse.content);
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 0.7;
        
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        
        speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error('Error in chat response:', error);
      
      // Use meaningful fallback responses
      const fallbackResponses = [
        "I appreciate you sharing that with me, Krish. I want to create a safe space for you to express yourself. Could you tell me more about what's on your mind?",
        "Thank you for opening up to me. Everyone's mental health journey is unique, and I'm here to support you. What made you decide to reach out today?",
        "I'm genuinely interested in understanding your experience better. Sometimes talking about our feelings can help - would you like to share more about how you're doing?"
      ];
      
      const fallbackResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
        sender: 'ai',
        timestamp: new Date(),
        isEmergency: false
      };
      
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not supported in this browser');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Emergency Alert */}
      {emergencyMode && (
        <Alert className="m-4 border-red-500 bg-red-50 dark:bg-red-950">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Emergency support resources are available. You're not alone.</span>
            <div className="flex space-x-2">
              <Button size="sm" variant="destructive">
                <Phone className="w-4 h-4 mr-1" />
                Call 988
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setEmergencyMode(false)}
              >
                Dismiss
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Chat Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-start space-x-2 max-w-[80%] ${
                message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  message.sender === 'user' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gradient-to-br from-purple-500 to-blue-600 text-white'
                }`}>
                  {message.sender === 'user' ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>

                {/* Message Content */}
                <Card className={`p-3 ${
                  message.sender === 'user' 
                    ? 'bg-blue-500 text-white' 
                    : message.isEmergency 
                      ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800'
                      : 'bg-muted'
                }`}>
                  <div className="space-y-2">
                    <p className={`${largeFont ? 'text-base' : 'text-sm'} leading-relaxed`}>
                      {message.content}
                    </p>
                    
                    {/* Message metadata */}
                    <div className="flex items-center justify-between text-xs opacity-70">
                      <span>
                        {message.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                      {message.emotion && (
                        <Badge variant="secondary" className="text-xs capitalize">
                          {message.emotion}
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 text-white flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <Card className="p-3 bg-muted">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-1" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-2" />
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Voice Transcription Display */}
      {transcription && (
        <div className="px-4 py-2 bg-blue-50 dark:bg-blue-950 border-t">
          <div className="flex items-center space-x-2">
            <Mic className="w-4 h-4 text-blue-500 animate-pulse" />
            <span className="text-sm text-blue-700 dark:text-blue-300">
              Listening: "{transcription}"
            </span>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t p-4">
        <div className="flex items-center space-x-2">
          <div className="flex-1 relative">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message or use voice..."
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              className={largeFont ? 'text-base' : 'text-sm'}
            />
          </div>
          
          {/* Voice Button */}
          <Button
            variant={isRecording ? "destructive" : "outline"}
            size="icon"
            onClick={toggleRecording}
            className={isRecording ? 'animate-pulse' : ''}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </Button>

          {/* Stop Speaking Button */}
          {isSpeaking && (
            <Button
              variant="outline"
              size="icon"
              onClick={stopSpeaking}
            >
              <VolumeX className="w-4 h-4" />
            </Button>
          )}

          {/* Send Button */}
          <Button onClick={handleSendMessage} disabled={!inputValue.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center justify-start mt-2 text-xs text-muted-foreground">
          <div className="flex items-center space-x-4">
            <span>Press Enter to send</span>
            {isSpeaking && (
              <div className="flex items-center space-x-1 text-blue-500">
                <Volume2 className="w-3 h-3" />
                <span>AI is speaking...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}