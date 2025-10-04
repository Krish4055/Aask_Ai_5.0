import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Camera, 
  CameraOff, 
  BookOpen, 
  Heart,
  Smile,
  Frown,
  Meh,
  Angry,
  Zap
} from 'lucide-react';

interface LeftPanelProps {
  currentEmotion: string;
  onEmotionChange: (emotion: string) => void;
  onMoodJournalOpen: () => void;
  largeFont: boolean;
}

const emotions = [
  { name: 'happy', icon: Smile, color: 'text-green-500', confidence: 85 },
  { name: 'sad', icon: Frown, color: 'text-blue-500', confidence: 12 },
  { name: 'angry', icon: Angry, color: 'text-red-500', confidence: 3 },
  { name: 'neutral', icon: Meh, color: 'text-gray-500', confidence: 0 },
  { name: 'surprised', icon: Zap, color: 'text-yellow-500', confidence: 0 }
];

export function LeftPanel({ 
  currentEmotion, 
  onEmotionChange, 
  onMoodJournalOpen,
  largeFont 
}: LeftPanelProps) {
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simulate emotion detection
  useEffect(() => {
    if (cameraEnabled && isDetecting) {
      const interval = setInterval(() => {
        const randomEmotions = ['happy', 'neutral', 'sad', 'surprised'];
        const newEmotion = randomEmotions[Math.floor(Math.random() * randomEmotions.length)];
        onEmotionChange(newEmotion);
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [cameraEnabled, isDetecting, onEmotionChange]);

  const toggleCamera = async () => {
    if (!cameraEnabled) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 320, height: 240 } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setCameraEnabled(true);
        setIsDetecting(true);
      } catch (error) {
        console.error('Camera access denied:', error);
        // Simulate camera for demo
        setCameraEnabled(true);
        setIsDetecting(true);
      }
    } else {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      setCameraEnabled(false);
      setIsDetecting(false);
    }
  };

  const currentEmotionData = emotions.find(e => e.name === currentEmotion) || emotions[3];
  const EmotionIcon = currentEmotionData.icon;

  return (
    <div className="w-80 border-r bg-background/50 p-4 space-y-4">
      {/* Webcam Feed */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className={`flex items-center justify-between ${largeFont ? 'text-lg' : 'text-base'}`}>
            <span>Face Recognition</span>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleCamera}
              className="h-8"
            >
              {cameraEnabled ? (
                <CameraOff className="h-4 w-4" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Video Feed */}
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
            {cameraEnabled ? (
              <>
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full"
                  style={{ display: 'none' }}
                />
                {/* Overlay for face detection */}
                <div className="absolute inset-0 border-2 border-green-400 rounded-lg opacity-50" />
                <div className="absolute top-2 left-2">
                  <Badge variant="secondary" className="text-xs">
                    Detecting...
                  </Badge>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Camera className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">Camera Off</p>
                </div>
              </div>
            )}
          </div>

          {/* Current Emotion Display */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className={`font-medium ${largeFont ? 'text-base' : 'text-sm'}`}>
                Current Emotion
              </span>
              <Badge variant="outline" className="capitalize">
                <EmotionIcon className={`w-3 h-3 mr-1 ${currentEmotionData.color}`} />
                {currentEmotion}
              </Badge>
            </div>
            
            {/* Emotion Confidence Bars */}
            <div className="space-y-1">
              {emotions.map((emotion) => {
                const IconComponent = emotion.icon;
                const isActive = emotion.name === currentEmotion;
                const confidence = isActive ? currentEmotionData.confidence : emotion.confidence;
                
                return (
                  <div key={emotion.name} className="flex items-center space-x-2">
                    <IconComponent className={`w-3 h-3 ${emotion.color}`} />
                    <span className="text-xs capitalize w-16">{emotion.name}</span>
                    <Progress 
                      value={confidence} 
                      className="flex-1 h-2"
                    />
                    <span className="text-xs w-8 text-right">{confidence}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mood Journal Button */}
      <Card>
        <CardContent className="p-4">
          <Button
            onClick={onMoodJournalOpen}
            className="w-full"
            variant="outline"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            <span className={largeFont ? 'text-base' : 'text-sm'}>
              Daily Mood Journal
            </span>
          </Button>
        </CardContent>
      </Card>

      {/* Quick Wellness Check */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
            <Heart className="w-4 h-4 mr-2 text-red-500" />
            Wellness Check
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm text-muted-foreground">
            How are you feeling today?
          </div>
          <div className="grid grid-cols-5 gap-1">
            {['😢', '😕', '😐', '😊', '😄'].map((emoji, index) => (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                className="h-8 text-lg hover:bg-accent"
                onClick={() => {
                  const moodNames = ['very sad', 'sad', 'neutral', 'happy', 'very happy'];
                  onEmotionChange(moodNames[index].split(' ').pop() || 'neutral');
                }}
              >
                {emoji}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}