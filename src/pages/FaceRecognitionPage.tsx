import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import * as faceapi from 'face-api.js';
import {
  Camera,
  CameraOff,
  BookOpen,
  ArrowLeft,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface EmotionData {
  name: string;
  icon: string;
  color: string;
  confidence: number;
}

const emotions: EmotionData[] = [
  { name: 'happy', icon: '😊', color: 'text-green-500', confidence: 0 },
  { name: 'excited', icon: '🤩', color: 'text-yellow-400', confidence: 0 },
  { name: 'calm', icon: '😌', color: 'text-blue-300', confidence: 0 },
  { name: 'loving', icon: '😍', color: 'text-pink-500', confidence: 0 },
  { name: 'sad', icon: '😢', color: 'text-blue-500', confidence: 0 },
  { name: 'anxious', icon: '😰', color: 'text-purple-500', confidence: 0 },
  { name: 'angry', icon: '😠', color: 'text-red-500', confidence: 0 },
  { name: 'afraid', icon: '😨', color: 'text-orange-500', confidence: 0 },
  { name: 'thoughtful', icon: '🤔', color: 'text-indigo-500', confidence: 0 },
  { name: 'neutral', icon: '😐', color: 'text-gray-500', confidence: 0 },
  { name: 'surprised', icon: '😲', color: 'text-yellow-500', confidence: 0 },
  { name: 'confused', icon: '😕', color: 'text-amber-500', confidence: 0 },
  { name: 'tired', icon: '😴', color: 'text-slate-400', confidence: 0 },
];

export default function FaceRecognitionPage() {
  const navigate = useNavigate();
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [emotionConfidences, setEmotionConfidences] = useState<{ [key: string]: number }>({});
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionInterval = useRef<number>();
  const streamRef = useRef<MediaStream | null>(null);

  // Load face detection models
  useEffect(() => {
    const loadModels = async () => {
      setIsModelLoading(true);
      try {
        const MODEL_URL = '/models';
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
        setModelLoaded(true);
      } catch (error) {
        console.error('Error loading models:', error);
      }
      setIsModelLoading(false);
    };

    loadModels();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(err => console.error('Play error:', err));
        };
        streamRef.current = stream;
        setCameraEnabled(true);

        // Start detection after a small delay to ensure video is ready
        setTimeout(() => {
          detectionInterval.current = window.setInterval(detectFace, 100);
        }, 500);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Camera access denied. Please allow camera permissions in your browser settings.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (detectionInterval.current) {
      clearInterval(detectionInterval.current);
    }
    setCameraEnabled(false);
  };

  const detectFace = async () => {
    if (!videoRef.current || !canvasRef.current || !modelLoaded) return;

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video.readyState === 4) {
        // Setup canvas dimensions to match video
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        faceapi.matchDimensions(canvas, displaySize);

        // Detect faces with expressions
        const detections = await faceapi
          .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detections && detections.length > 0) {
          const expressions = detections[0].expressions as unknown as { [key: string]: number };
          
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
      console.error('Detection error:', error);
    }
  };

  const sortedEmotions = emotions
    .map((e) => ({
      ...e,
      confidence: emotionConfidences[e.name] || 0,
    }))
    .sort((a, b) => b.confidence - a.confidence);

  const topEmotion = sortedEmotions[0];

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Header */}
      <motion.div
        className="flex items-center justify-between p-6 border-b border-slate-700"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">Face Recognition</h1>
            <p className="text-slate-400 text-sm">Real-time emotion detection</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="text-slate-400 hover:text-white"
        >
          {isFullscreen ? (
            <Minimize2 className="w-5 h-5" />
          ) : (
            <Maximize2 className="w-5 h-5" />
          )}
        </Button>
      </motion.div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-5rem)] gap-6 p-6">
        {/* Camera Section */}
        <motion.div
          className="flex-1 flex flex-col"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="flex-1 bg-slate-800/50 border-slate-700 overflow-hidden flex flex-col">
            <CardContent className="flex-1 p-0 flex flex-col">
              {!cameraEnabled ? (
                <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Camera className="w-24 h-24 text-cyan-400 mb-4" />
                  </motion.div>
                  <p className="text-slate-400 mb-6 text-center max-w-xs">
                    {isModelLoading
                      ? 'Loading AI models...'
                      : 'Enable your camera to start emotion detection'}
                  </p>
                  <Button
                    onClick={startCamera}
                    disabled={isModelLoading || !modelLoaded}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Enable Camera
                  </Button>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    className="w-full h-full object-cover"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                    <Button
                      onClick={stopCamera}
                      variant="destructive"
                      className="flex-1"
                    >
                      <CameraOff className="w-4 h-4 mr-2" />
                      Stop Camera
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Emotion Detection Panel */}
        <motion.div
          className="w-96 flex flex-col gap-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          {/* Current Emotion */}
          <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
            <CardContent className="pt-6">
              <p className="text-slate-400 text-sm mb-2">Current Emotion</p>
              <motion.div
                className="flex items-center gap-4"
                key={currentEmotion}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <span className="text-5xl">
                  {emotions.find((e) => e.name === currentEmotion)?.icon}
                </span>
                <div>
                  <p className="text-2xl font-bold text-white capitalize">
                    {currentEmotion}
                  </p>
                  <p className="text-slate-400 text-sm">
                    {topEmotion
                      ? `${(topEmotion.confidence * 100).toFixed(1)}% confident`
                      : 'Detecting...'}
                  </p>
                </div>
              </motion.div>
            </CardContent>
          </Card>

          {/* Emotion Breakdown */}
          <Card className="bg-slate-800/50 border-slate-700 flex-1 overflow-auto">
            <CardContent className="pt-6">
              <p className="text-slate-400 text-sm mb-4 font-semibold">
                Emotion Breakdown
              </p>
              <div className="space-y-3">
                {sortedEmotions.slice(0, 8).map((emotion) => (
                  <motion.div
                    key={emotion.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{emotion.icon}</span>
                        <span className="text-sm text-slate-300 capitalize">
                          {emotion.name}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-cyan-400">
                        {(emotion.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <Progress
                      value={emotion.confidence * 100}
                      className="h-2 bg-slate-700"
                    />
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Save Emotion */}
          <Button
            onClick={() => {
              const entry = {
                date: new Date().toISOString(),
                emotion: currentEmotion,
                confidence: topEmotion?.confidence || 0,
              };
              const entries = JSON.parse(localStorage.getItem('emotionEntries') || '[]');
              entries.push(entry);
              localStorage.setItem('emotionEntries', JSON.stringify(entries));
              navigate('/dashboard');
            }}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            Save to Journal
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
