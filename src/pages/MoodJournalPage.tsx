import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import * as faceapi from 'face-api.js';
import { ArrowLeft, Save, Camera, CameraOff } from 'lucide-react';

const moodOptions = [
  { value: 1, label: 'Very Bad', emoji: '😢', color: 'from-red-500 to-red-600' },
  { value: 2, label: 'Bad', emoji: '😞', color: 'from-orange-500 to-orange-600' },
  { value: 3, label: 'Okay', emoji: '😐', color: 'from-yellow-500 to-yellow-600' },
  { value: 4, label: 'Good', emoji: '🙂', color: 'from-blue-500 to-blue-600' },
  { value: 5, label: 'Great', emoji: '😊', color: 'from-green-500 to-green-600' },
];

const emotionEmojis: { [key: string]: string } = {
  happy: '😊',
  excited: '🤩',
  calm: '😌',
  loving: '😍',
  sad: '😢',
  anxious: '😰',
  angry: '😠',
  afraid: '😨',
  thoughtful: '🤔',
  neutral: '😐',
  surprised: '😲',
  confused: '😕',
  tired: '😴',
};

export default function MoodJournalPage() {
  const navigate = useNavigate();
  const [selectedMood, setSelectedMood] = useState(3);
  const [journalEntry, setJournalEntry] = useState('');
  const [activities, setActivities] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  
  // Camera and emotion detection
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [emotionConfidences, setEmotionConfidences] = useState<{ [key: string]: number }>({});
  const [detectedEmotion, setDetectedEmotion] = useState('neutral');
  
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

    // Cleanup on unmount
    return () => {
      stopCamera();
    };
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
          setDetectedEmotion(mappedEmotion);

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

  const topEmotions = Object.entries(emotionConfidences)
    .map(([name, confidence]) => ({ name, confidence }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);

  const activityOptions = [
    '🏃 Exercise',
    '🧘 Meditation',
    '📚 Reading',
    '🎵 Music',
    '👥 Social',
    '💤 Sleep',
    '🍽️ Eating',
    '🎮 Gaming',
    '🎨 Creative',
    '🌳 Nature',
  ];

  const toggleActivity = (activity: string) => {
    setActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((a) => a !== activity)
        : [...prev, activity]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    const entry = {
      date: new Date().toISOString(),
      moodRating: selectedMood,
      moodLabel: moodOptions.find((m) => m.value === selectedMood)?.label,
      entry: journalEntry,
      activities,
      detectedEmotion: detectedEmotion,
      emotionConfidence: emotionConfidences[detectedEmotion] || 0,
    };

    const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
    entries.push(entry);
    localStorage.setItem('moodEntries', JSON.stringify(entries));

    setTimeout(() => {
      setIsSaving(false);
      navigate('/dashboard');
    }, 500);
  };

  const currentMood = moodOptions.find((m) => m.value === selectedMood);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <motion.div
        className="flex items-center gap-4 p-6 border-b border-slate-700"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/dashboard')}
          className="text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-white">Mood Journal</h1>
          <p className="text-slate-400 text-sm">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Camera and Emotion Detection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Camera Feed */}
            <div className="lg:col-span-2">
              <Card className="bg-slate-800/50 border-slate-700 overflow-hidden">
                <CardContent className="p-0">
                  {!cameraEnabled ? (
                    <div className="flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 h-80">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Camera className="w-16 h-16 text-cyan-400 mb-4" />
                      </motion.div>
                      <p className="text-slate-400 mb-4 text-center">
                        {isModelLoading
                          ? 'Loading AI models...'
                          : 'Enable camera to see real-time emotion detection'}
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
                    <div className="relative h-80 bg-black">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        className="w-full h-full object-cover"
                      />
                      <canvas ref={canvasRef} className="hidden" />
                      <Button
                        onClick={stopCamera}
                        variant="destructive"
                        className="absolute bottom-4 left-4"
                      >
                        <CameraOff className="w-4 h-4 mr-2" />
                        Stop Camera
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Detected Emotion */}
            <div>
              <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 h-80">
                <CardContent className="pt-6 h-full flex flex-col">
                  <p className="text-slate-400 text-sm mb-4 font-semibold">Detected Emotion</p>
                  {cameraEnabled && Object.keys(emotionConfidences).length > 0 ? (
                    <>
                      <motion.div
                        className="flex-1 flex flex-col items-center justify-center mb-4"
                        key={detectedEmotion}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                      >
                        <span className="text-5xl mb-3">
                          {emotionEmojis[detectedEmotion] || '😐'}
                        </span>
                        <p className="text-xl font-bold text-white capitalize text-center">
                          {detectedEmotion}
                        </p>
                      </motion.div>
                      <div className="space-y-2">
                        {topEmotions.map((emotion) => (
                          <motion.div
                            key={emotion.name}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs text-slate-400 capitalize">
                                {emotion.name}
                              </span>
                              <span className="text-xs font-semibold text-cyan-400">
                                {(emotion.confidence * 100).toFixed(0)}%
                              </span>
                            </div>
                            <Progress
                              value={emotion.confidence * 100}
                              className="h-1.5 bg-slate-700"
                            />
                          </motion.div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center">
                      <p className="text-slate-500 text-sm text-center">
                        Enable camera to detect emotions
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>

        {/* Mood Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <p className="text-slate-300 font-semibold mb-4">How are you feeling today?</p>
              <div className="grid grid-cols-5 gap-3">
                {moodOptions.map((mood) => (
                  <motion.button
                    key={mood.value}
                    onClick={() => setSelectedMood(mood.value)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-4 rounded-lg transition-all duration-300 ${
                      selectedMood === mood.value
                        ? `bg-gradient-to-br ${mood.color} text-white shadow-lg`
                        : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    <div className="text-3xl mb-2">{mood.emoji}</div>
                    <div className="text-xs font-semibold">{mood.label}</div>
                  </motion.button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <p className="text-slate-300 font-semibold mb-4">What did you do today?</p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {activityOptions.map((activity) => (
                  <motion.button
                    key={activity}
                    onClick={() => toggleActivity(activity)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-3 rounded-lg transition-all duration-300 text-sm font-medium ${
                      activities.includes(activity)
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                        : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {activity}
                  </motion.button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Journal Entry */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <p className="text-slate-300 font-semibold mb-4">Write your thoughts...</p>
              <Textarea
                placeholder="Share what's on your mind. This is a safe space for your thoughts and feelings..."
                value={journalEntry}
                onChange={(e) => setJournalEntry(e.target.value)}
                className="min-h-48 bg-slate-700/50 border-slate-600 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-cyan-500"
              />
              <p className="text-xs text-slate-500 mt-2">
                {journalEntry.length} characters
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
            <CardContent className="pt-6">
              <p className="text-slate-300 font-semibold mb-4">Today's Summary</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Mood:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{currentMood?.emoji}</span>
                    <Badge className={`bg-gradient-to-r ${currentMood?.color} text-white`}>
                      {currentMood?.label}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-slate-400">Activities:</span>
                  <div className="flex flex-wrap gap-2 justify-end">
                    {activities.length > 0 ? (
                      activities.map((activity) => (
                        <Badge
                          key={activity}
                          variant="outline"
                          className="border-cyan-500/50 text-cyan-400"
                        >
                          {activity}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-slate-500 text-sm">None selected</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="flex gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
            className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Entry'}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
