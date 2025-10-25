import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import * as faceapi from 'face-api.js';
import { 
  Camera, 
  CameraOff, 
  BookOpen, 
  Heart,
  Smile,
  Frown,
  Meh,
  Angry,
  Zap,
  AlertTriangle,
  Brain,
  Cloud,
  Sun,
  Cloudy,
  Moon,
  CloudRain,
  Scan,
  Play,
  Pause
} from 'lucide-react';

interface LeftPanelProps {
  currentEmotion: string;
  onEmotionChange: (emotion: string) => void;
  onMoodJournalOpen: () => void;
  largeFont: boolean;
}

interface EmotionData {
  name: string;
  icon: any;
  color: string;
  confidence: number;
}

const emotions: EmotionData[] = [
  { name: 'happy', icon: Smile, color: 'text-green-500', confidence: 0 },
  { name: 'excited', icon: Sun, color: 'text-yellow-400', confidence: 0 },
  { name: 'calm', icon: Cloud, color: 'text-blue-300', confidence: 0 },
  { name: 'loving', icon: Heart, color: 'text-pink-500', confidence: 0 },
  { name: 'sad', icon: Frown, color: 'text-blue-500', confidence: 0 },
  { name: 'anxious', icon: CloudRain, color: 'text-purple-500', confidence: 0 },
  { name: 'angry', icon: Angry, color: 'text-red-500', confidence: 0 },
  { name: 'afraid', icon: AlertTriangle, color: 'text-orange-500', confidence: 0 },
  { name: 'thoughtful', icon: Brain, color: 'text-indigo-500', confidence: 0 },
  { name: 'neutral', icon: Meh, color: 'text-gray-500', confidence: 0 },
  { name: 'surprised', icon: Zap, color: 'text-yellow-500', confidence: 0 },
  { name: 'confused', icon: Cloudy, color: 'text-amber-500', confidence: 0 },
  { name: 'tired', icon: Moon, color: 'text-slate-400', confidence: 0 }
];

export function LeftPanel({ 
  currentEmotion, 
  onEmotionChange, 
  onMoodJournalOpen,
  largeFont 
}: LeftPanelProps) {
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [continuousMode, setContinuousMode] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [emotionConfidences, setEmotionConfidences] = useState<{ [key: string]: number }>({});
  const [error, setError] = useState<string>('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionInterval = useRef<number>();
  const streamRef = useRef<MediaStream | null>(null);

  // Load face detection models
  useEffect(() => {
    const loadModels = async () => {
      setIsModelLoading(true);
      setError('');
      try {
        // Load models from public directory
        const MODEL_URL = '/models';
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
        setModelLoaded(true);
        console.log('Models loaded successfully');
      } catch (error) {
        console.error('Error loading models:', error);
        setError('Failed to load models. Make sure model files are in /public/models/');
      }
      setIsModelLoading(false);
    };

    loadModels();

    return () => {
      // Cleanup detection interval
      if (detectionInterval.current) {
        clearInterval(detectionInterval.current);
      }
      // Stop camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Real emotion detection using face-api.js
  useEffect(() => {
    if (cameraEnabled && continuousMode && modelLoaded && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      const detectEmotions = async () => {
        try {
          if (video.readyState === 4) {
            // Setup canvas dimensions to match video
            const displaySize = { width: video.videoWidth, height: video.videoHeight };
            faceapi.matchDimensions(canvas, displaySize);

            // Detect faces with expressions
            const detections = await faceapi
              .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
              .withFaceExpressions();

            if (detections && detections.length > 0) {
              const expressions = detections[0].expressions;
              
              // Get the dominant emotion
              let maxEmotion = 'neutral';
              let maxValue = 0;
              
              Object.entries(expressions).forEach(([emotion, value]) => {
                if (value > maxValue) {
                  maxValue = value;
                  maxEmotion = emotion;
                }
              });

              // Map face-api emotions to our emotion set
              const emotionMap: { [key: string]: string } = {
                happy: 'happy',
                sad: 'sad',
                angry: 'angry',
                neutral: 'neutral',
                surprised: 'surprised',
                fearful: 'afraid',
                disgusted: 'angry'
              };

              const mappedEmotion = emotionMap[maxEmotion] || 'neutral';
              
              // Update confidences for all emotions
              const newConfidences: { [key: string]: number } = {
                happy: Math.round((expressions.happy || 0) * 100),
                sad: Math.round((expressions.sad || 0) * 100),
                angry: Math.round((expressions.angry || 0) * 100),
                neutral: Math.round((expressions.neutral || 0) * 100),
                surprised: Math.round((expressions.surprised || 0) * 100),
                afraid: Math.round((expressions.fearful || 0) * 100),
                // Set others to 0 for now
                excited: 0,
                calm: 0,
                loving: 0,
                anxious: 0,
                thoughtful: 0,
                confused: 0,
                tired: 0
              };

              setEmotionConfidences(newConfidences);
              onEmotionChange(mappedEmotion);

              // Draw detections on canvas
              const resizedDetections = faceapi.resizeResults(detections, displaySize);
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                faceapi.draw.drawDetections(canvas, resizedDetections);
              }
            }
          }
        } catch (error) {
          console.error('Error detecting emotions:', error);
        }
      };

      // Run detection every 500ms (less frequent)
      detectionInterval.current = window.setInterval(detectEmotions, 500);

      return () => {
        if (detectionInterval.current) {
          clearInterval(detectionInterval.current);
        }
      };
    } else {
      // Clear interval if continuous mode is off
      if (detectionInterval.current) {
        clearInterval(detectionInterval.current);
      }
    }
  }, [cameraEnabled, continuousMode, modelLoaded, onEmotionChange]);

  const toggleCamera = async () => {
    if (!cameraEnabled) {
      if (!modelLoaded) {
        setError('Models are still loading. Please wait...');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 }
          } 
        });
        
        streamRef.current = stream;
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
          };
        }
        
        setCameraEnabled(true);
        setError('');
      } catch (error) {
        console.error('Camera access denied:', error);
        setError('Camera access denied. Please allow camera permissions in your browser.');
      }
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setCameraEnabled(false);
      setContinuousMode(false);
      setIsDetecting(false);
    }
  };

  const detectOnce = async () => {
    if (!cameraEnabled || !modelLoaded || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    setIsDetecting(true);

    try {
      if (video.readyState === 4) {
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        faceapi.matchDimensions(canvas, displaySize);

        const detections = await faceapi
          .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detections && detections.length > 0) {
          const expressions = detections[0].expressions;
          
          let maxEmotion = 'neutral';
          let maxValue = 0;
          
          Object.entries(expressions).forEach(([emotion, value]) => {
            if (value > maxValue) {
              maxValue = value;
              maxEmotion = emotion;
            }
          });

          const emotionMap: { [key: string]: string } = {
            happy: 'happy',
            sad: 'sad',
            angry: 'angry',
            neutral: 'neutral',
            surprised: 'surprised',
            fearful: 'afraid',
            disgusted: 'angry'
          };

          const mappedEmotion = emotionMap[maxEmotion] || 'neutral';
          
          const newConfidences: { [key: string]: number } = {
            happy: Math.round((expressions.happy || 0) * 100),
            sad: Math.round((expressions.sad || 0) * 100),
            angry: Math.round((expressions.angry || 0) * 100),
            neutral: Math.round((expressions.neutral || 0) * 100),
            surprised: Math.round((expressions.surprised || 0) * 100),
            afraid: Math.round((expressions.fearful || 0) * 100),
            excited: 0,
            calm: 0,
            loving: 0,
            anxious: 0,
            thoughtful: 0,
            confused: 0,
            tired: 0
          };

          setEmotionConfidences(newConfidences);
          onEmotionChange(mappedEmotion);

          // Draw detections on canvas
          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            faceapi.draw.drawDetections(canvas, resizedDetections);
          }

          // Clear canvas after 2 seconds
          setTimeout(() => {
            if (ctx) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
          }, 2000);
        } else {
          setError('No face detected. Please look at the camera.');
          setTimeout(() => setError(''), 3000);
        }
      }
    } catch (error) {
      console.error('Error detecting emotions:', error);
      setError('Detection failed. Please try again.');
      setTimeout(() => setError(''), 3000);
    }

    setIsDetecting(false);
  };

  const currentEmotionData = emotions.find(e => e.name === currentEmotion) || emotions[9];
  const EmotionIcon = currentEmotionData.icon;

  return (
    <div className="w-80 border-r bg-background/50 p-4 space-y-4 overflow-y-auto">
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
              disabled={isModelLoading}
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
          {/* Error Message */}
          {error && (
            <div className="text-xs text-red-500 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}

          {/* Loading Message */}
          {isModelLoading && (
            <div className="text-xs text-blue-500 bg-blue-50 p-2 rounded">
              Loading AI models...
            </div>
          )}

          {/* Video Feed */}
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              muted
              playsInline
              autoPlay
              style={{ display: cameraEnabled ? 'block' : 'none' }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ display: cameraEnabled ? 'block' : 'none' }}
            />
            {cameraEnabled ? (
              <div className="absolute top-2 left-2 right-2 flex justify-between z-10">
                <Badge variant="secondary" className="text-xs">
                  {continuousMode ? 'Auto-detecting' : 'Manual mode'}
                </Badge>
                <Badge variant="secondary" className="text-xs bg-green-500/20">
                  Camera Active
                </Badge>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Camera className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">Camera Off</p>
                  <p className="text-xs mt-1">
                    {isModelLoading ? 'Loading models...' : 'Click to enable'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Detection Controls */}
          {cameraEnabled && (
            <div className="flex gap-2">
              <Button
                onClick={detectOnce}
                className="flex-1"
                size="sm"
                disabled={isDetecting || continuousMode}
              >
                <Scan className="w-3 h-3 mr-1" />
                {isDetecting ? 'Detecting...' : 'Scan Now'}
              </Button>
              <Button
                onClick={() => setContinuousMode(!continuousMode)}
                variant={continuousMode ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
              >
                {continuousMode ? (
                  <>
                    <Pause className="w-3 h-3 mr-1" />
                    Stop Auto
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 mr-1" />
                    Auto Detect
                  </>
                )}
              </Button>
            </div>
          )}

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
                const confidence = emotionConfidences[emotion.name] || 0;
                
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
                  const moodNames = ['sad', 'sad', 'neutral', 'happy', 'happy'];
                  onEmotionChange(moodNames[index]);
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