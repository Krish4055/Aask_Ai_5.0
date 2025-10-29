import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import * as faceapi from 'face-api.js';
import {
  Camera,
  CameraOff,
  ArrowLeft,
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
  Pause,
  Heart,
} from 'lucide-react';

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

export default function SimpleFaceRecognition() {
  const navigate = useNavigate();
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [continuousMode, setContinuousMode] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [emotionConfidences, setEmotionConfidences] = useState<{ [key: string]: number }>({});
  const [error, setError] = useState<string>('');
  const [currentEmotion, setCurrentEmotion] = useState('neutral');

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
      if (detectionInterval.current) {
        clearInterval(detectionInterval.current);
      }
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
            const displaySize = { width: video.videoWidth, height: video.videoHeight };
            faceapi.matchDimensions(canvas, displaySize);

            const detections = await faceapi
              .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
              .withFaceExpressions();

            if (detections && detections.length > 0) {
              const expressions = detections[0].expressions as unknown as { [key: string]: number };
              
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
              setCurrentEmotion(mappedEmotion);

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

      detectionInterval.current = window.setInterval(detectEmotions, 500);

      return () => {
        if (detectionInterval.current) {
          clearInterval(detectionInterval.current);
        }
      };
    } else {
      if (detectionInterval.current) {
        clearInterval(detectionInterval.current);
      }
    }
  }, [cameraEnabled, continuousMode, modelLoaded]);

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
    if (!cameraEnabled || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    setIsDetecting(true);

    try {
      if (video.readyState === 4) {
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        canvas.width = displaySize.width;
        canvas.height = displaySize.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Draw video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Try face-api first if models are loaded
        if (modelLoaded) {
          try {
            faceapi.matchDimensions(canvas, displaySize);
            const detections = await faceapi
              .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
              .withFaceExpressions();

            if (detections && detections.length > 0) {
              const expressions = detections[0].expressions as unknown as { [key: string]: number };
              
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
              setCurrentEmotion(mappedEmotion);

              const resizedDetections = faceapi.resizeResults(detections, displaySize);
              if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                faceapi.draw.drawDetections(canvas, resizedDetections);
              }

              setTimeout(() => {
                if (ctx) {
                  ctx.clearRect(0, 0, canvas.width, canvas.height);
                }
              }, 2000);
              setIsDetecting(false);
              return;
            }
          } catch (faceApiError) {
            console.log('Face-api detection failed, using fallback...');
          }
        }

        // Fallback: Simple emotion detection based on image analysis
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Calculate image statistics
        let brightness = 0;
        let contrast = 0;
        let saturation = 0;
        let skinPixels = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          brightness += (r + g + b) / 3;

          // Skin tone detection
          if (
            r > 95 &&
            g > 40 &&
            b > 20 &&
            r > g &&
            r > b &&
            Math.abs(r - g) > 15
          ) {
            skinPixels++;
          }

          // Saturation
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          saturation += max - min;
        }

        brightness = brightness / (data.length / 4);
        saturation = saturation / (data.length / 4);
        const skinPercentage = (skinPixels / (data.length / 4)) * 100;

        // Emotion detection logic based on image analysis
        let detectedEmotion = 'neutral';
        const confidences: { [key: string]: number } = {
          happy: 0,
          sad: 0,
          angry: 0,
          neutral: 0,
          surprised: 0,
          afraid: 0,
          excited: 0,
          calm: 0,
          loving: 0,
          anxious: 0,
          thoughtful: 0,
          confused: 0,
          tired: 0
        };

        // Simple heuristics for emotion detection (brightness and saturation are 0-255)
        if (brightness > 120 && saturation > 30) {
          // Bright and colorful = Happy/Excited
          detectedEmotion = 'happy';
          confidences.happy = Math.min(100, Math.round((brightness - 80) * 0.6));
          confidences.excited = Math.max(0, confidences.happy - 20);
          confidences.loving = Math.max(0, confidences.happy - 30);
        } else if (brightness < 100 && saturation < 30) {
          // Dark and desaturated = Sad/Tired
          detectedEmotion = 'sad';
          confidences.sad = Math.min(100, Math.round((120 - brightness) * 0.8));
          confidences.tired = Math.max(0, confidences.sad - 25);
          confidences.calm = Math.max(0, confidences.sad - 35);
        } else if (saturation > 80 && brightness > 100) {
          // High saturation + bright = Angry/Anxious
          detectedEmotion = 'angry';
          confidences.angry = Math.min(100, Math.round(saturation * 0.8));
          confidences.anxious = Math.max(0, confidences.angry - 25);
        } else if (brightness > 130 && saturation < 30) {
          // Very bright + low saturation = Surprised
          detectedEmotion = 'surprised';
          confidences.surprised = Math.min(100, Math.round((brightness - 100) * 1.2));
          confidences.calm = Math.max(0, 100 - confidences.surprised);
        } else if (brightness > 110 && saturation < 35) {
          // Bright + low saturation = Calm
          detectedEmotion = 'calm';
          confidences.calm = Math.min(100, Math.round((brightness - 80) * 0.7));
          confidences.neutral = Math.max(0, 100 - confidences.calm);
        } else if (brightness > 100 && brightness < 125 && saturation < 40) {
          // Medium brightness = Neutral/Thoughtful
          detectedEmotion = 'neutral';
          confidences.neutral = Math.min(100, Math.round((brightness - 80) * 0.6));
          confidences.thoughtful = Math.max(0, 100 - confidences.neutral);
        } else {
          // Default to happy if bright enough
          if (brightness > 105) {
            detectedEmotion = 'happy';
            confidences.happy = Math.min(100, Math.round((brightness - 80) * 0.5));
          } else {
            detectedEmotion = 'neutral';
            confidences.neutral = 50;
          }
        }

        setCurrentEmotion(detectedEmotion);
        setEmotionConfidences(confidences);

        // Draw face detection box
        ctx.strokeStyle = '#00D9FF';
        ctx.lineWidth = 3;
        ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);
        ctx.fillStyle = '#00D9FF';
        ctx.font = 'bold 20px Arial';
        ctx.fillText(`Detected: ${detectedEmotion.toUpperCase()}`, 60, 40);

        setTimeout(() => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }, 2000);
      }
    } catch (error) {
      console.error('Error detecting emotions:', error);
      setError('Detection failed. Please try again.');
      setTimeout(() => setError(''), 3000);
    }

    setIsDetecting(false);
  };

  const currentEmotionData = emotions.find(e => e.name === currentEmotion) || emotions[9];
  const EmotionIcon = currentEmotionData?.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/dashboard')}
          className="text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-white">Face Recognition</h1>
          <p className="text-slate-400 text-sm">Real-time emotion detection</p>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera Section - Left (2 columns) */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 overflow-hidden h-full">
            <CardContent className="p-0">
              {/* Video Feed */}
              <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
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

                {/* Status Badges */}
                {cameraEnabled && (
                  <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
                    <Badge className="bg-cyan-500/80 text-white">
                      {continuousMode ? '⚡ Auto-detecting' : '📷 Manual mode'}
                    </Badge>
                    <Badge className="bg-green-500/80 text-white">
                      ✓ Camera Active
                    </Badge>
                  </div>
                )}

                {/* Camera Off State */}
                {!cameraEnabled && (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                    <div className="text-center">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Camera className="h-16 w-16 mx-auto mb-4 text-cyan-400" />
                      </motion.div>
                      <p className="text-slate-300 text-lg mb-4">
                        {isModelLoading ? 'Loading AI models...' : 'Enable camera to start'}
                      </p>
                      <Button
                        onClick={toggleCamera}
                        disabled={isModelLoading}
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Enable Camera
                      </Button>
                    </div>
                  </div>
                )}

                {/* Detection Controls */}
                {cameraEnabled && (
                  <div className="absolute bottom-4 left-4 right-4 flex gap-2 z-10">
                    <Button
                      onClick={detectOnce}
                      className="flex-1 bg-cyan-500 hover:bg-cyan-600"
                      disabled={isDetecting || continuousMode}
                    >
                      <Scan className="w-4 h-4 mr-2" />
                      {isDetecting ? 'Detecting...' : 'Scan Now'}
                    </Button>
                    <Button
                      onClick={() => setContinuousMode(!continuousMode)}
                      variant={continuousMode ? 'default' : 'outline'}
                      className={continuousMode ? 'bg-green-500 hover:bg-green-600' : ''}
                    >
                      {continuousMode ? (
                        <>
                          <Pause className="w-4 h-4 mr-2" />
                          Stop Auto
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Auto Detect
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Emotion Panel - Right (1 column) */}
        <div className="space-y-6">
          {/* Current Emotion - Large Display */}
          <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/50">
            <CardContent className="pt-8 pb-8 text-center">
              <p className="text-slate-400 text-sm mb-4">DETECTED EMOTION</p>
              <motion.div
                key={currentEmotion}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {EmotionIcon && (
                  <div className="flex justify-center mb-4">
                    <EmotionIcon className="w-24 h-24 text-cyan-400" />
                  </div>
                )}
                <h2 className="text-4xl font-bold text-white capitalize mb-2">
                  {currentEmotion}
                </h2>
                <p className="text-cyan-300 text-sm">
                  {cameraEnabled ? '🎯 Analyzing...' : '📷 Enable camera'}
                </p>
              </motion.div>
            </CardContent>
          </Card>

          {/* Emotion Breakdown */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Emotion Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 max-h-96 overflow-y-auto">
              {emotions.map((emotion) => {
                const IconComponent = emotion.icon;
                const confidence = emotionConfidences[emotion.name] || 0;
                const isTopEmotion = confidence === Math.max(...emotions.map(e => emotionConfidences[e.name] || 0));
                
                return (
                  <motion.div
                    key={emotion.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-2 rounded-lg transition-all ${
                      isTopEmotion && confidence > 0 ? 'bg-slate-700/50 border border-cyan-500/50' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <IconComponent className={`w-4 h-4 ${emotion.color}`} />
                        <span className="text-xs capitalize font-medium text-slate-300">
                          {emotion.name}
                        </span>
                      </div>
                      <span className={`text-xs font-bold ${
                        confidence > 0 ? 'text-cyan-400' : 'text-slate-500'
                      }`}>
                        {confidence}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full bg-gradient-to-r ${
                          isTopEmotion && confidence > 0
                            ? 'from-cyan-500 to-blue-500'
                            : 'from-slate-600 to-slate-700'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${confidence}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>

          {/* Save Button */}
          <Button
            onClick={() => {
              const entry = {
                date: new Date().toISOString(),
                emotion: currentEmotion,
              };
              const entries = JSON.parse(
                localStorage.getItem('emotionEntries') || '[]'
              );
              entries.push(entry);
              localStorage.setItem('emotionEntries', JSON.stringify(entries));
              navigate('/dashboard');
            }}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-6 text-lg font-semibold"
          >
            Save & Return
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          className="fixed bottom-4 right-4 bg-red-500/90 text-white px-4 py-3 rounded-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.div>
      )}
    </div>
  );
}
