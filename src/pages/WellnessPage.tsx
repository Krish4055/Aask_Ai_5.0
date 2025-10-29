import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, Clock, Zap } from 'lucide-react';

const wellnessActivities = [
  {
    id: 1,
    title: '5-Minute Breathing Exercise',
    description: 'Calm your mind with guided deep breathing',
    duration: '5 min',
    difficulty: 'Beginner',
    icon: '🫁',
    color: 'from-blue-500 to-cyan-500',
    benefits: ['Stress Relief', 'Focus', 'Relaxation'],
  },
  {
    id: 2,
    title: '10-Minute Meditation',
    description: 'Find inner peace with guided meditation',
    duration: '10 min',
    difficulty: 'Beginner',
    icon: '🧘',
    color: 'from-purple-500 to-pink-500',
    benefits: ['Mindfulness', 'Clarity', 'Peace'],
  },
  {
    id: 3,
    title: 'Progressive Muscle Relaxation',
    description: 'Release tension from your body systematically',
    duration: '15 min',
    difficulty: 'Intermediate',
    icon: '💆',
    color: 'from-green-500 to-emerald-500',
    benefits: ['Tension Relief', 'Body Awareness', 'Sleep'],
  },
  {
    id: 4,
    title: 'Gratitude Journaling',
    description: 'Reflect on things you\'re grateful for',
    duration: '8 min',
    difficulty: 'Beginner',
    icon: '🙏',
    color: 'from-yellow-500 to-orange-500',
    benefits: ['Positivity', 'Perspective', 'Happiness'],
  },
  {
    id: 5,
    title: 'Mindful Walking',
    description: 'Connect with nature while walking mindfully',
    duration: '20 min',
    difficulty: 'Intermediate',
    icon: '🚶',
    color: 'from-green-600 to-teal-500',
    benefits: ['Exercise', 'Fresh Air', 'Mental Clarity'],
  },
  {
    id: 6,
    title: 'Yoga Flow',
    description: 'Gentle yoga poses for flexibility and strength',
    duration: '15 min',
    difficulty: 'Intermediate',
    icon: '🧘‍♀️',
    color: 'from-indigo-500 to-purple-500',
    benefits: ['Flexibility', 'Strength', 'Balance'],
  },
];

export default function WellnessPage() {
  const navigate = useNavigate();
  const [selectedActivity, setSelectedActivity] = useState<number | null>(null);
  const [completedActivities, setCompletedActivities] = useState<number[]>([]);

  const handleActivityClick = (id: number) => {
    setSelectedActivity(id);
  };

  const handleCompleteActivity = (id: number) => {
    setCompletedActivities((prev) => [...prev, id]);
    setSelectedActivity(null);

    // Save to localStorage
    const completed = JSON.parse(localStorage.getItem('completedWellness') || '[]');
    completed.push({
      id,
      date: new Date().toISOString(),
      activity: wellnessActivities.find((a) => a.id === id)?.title,
    });
    localStorage.setItem('completedWellness', JSON.stringify(completed));
  };

  const selectedActivityData = wellnessActivities.find((a) => a.id === selectedActivity);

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
          <h1 className="text-2xl font-bold text-white">Wellness Activities</h1>
          <p className="text-slate-400 text-sm">
            Completed today: {completedActivities.length}
          </p>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="p-6">
        {selectedActivityData ? (
          // Activity Detail View
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-2xl mx-auto"
          >
            <Card className={`bg-gradient-to-br ${selectedActivityData.color} border-0 overflow-hidden`}>
              <CardContent className="p-8 text-white">
                <div className="text-6xl mb-6">{selectedActivityData.icon}</div>
                <h2 className="text-3xl font-bold mb-2">{selectedActivityData.title}</h2>
                <p className="text-white/80 mb-6">{selectedActivityData.description}</p>

                <div className="grid grid-cols-3 gap-4 mb-8 bg-white/10 rounded-lg p-4">
                  <div>
                    <p className="text-white/60 text-sm">Duration</p>
                    <p className="text-xl font-semibold flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      {selectedActivityData.duration}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/60 text-sm">Difficulty</p>
                    <p className="text-xl font-semibold">{selectedActivityData.difficulty}</p>
                  </div>
                  <div>
                    <p className="text-white/60 text-sm">Energy</p>
                    <p className="text-xl font-semibold flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      Medium
                    </p>
                  </div>
                </div>

                <div className="mb-8">
                  <p className="text-white/80 font-semibold mb-3">Benefits:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedActivityData.benefits.map((benefit) => (
                      <Badge
                        key={benefit}
                        className="bg-white/20 text-white border-white/30"
                      >
                        {benefit}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Activity Content */}
                <div className="bg-white/10 rounded-lg p-6 mb-8">
                  <h3 className="text-xl font-semibold mb-4">Get Started</h3>
                  <div className="space-y-3 text-white/90">
                    {selectedActivityData.id === 1 && (
                      <>
                        <p>1. Find a comfortable position, sitting or lying down</p>
                        <p>2. Close your eyes and take a deep breath in through your nose</p>
                        <p>3. Hold for 4 counts, then exhale slowly through your mouth</p>
                        <p>4. Repeat this pattern for 5 minutes</p>
                      </>
                    )}
                    {selectedActivityData.id === 2 && (
                      <>
                        <p>1. Sit in a quiet, comfortable place</p>
                        <p>2. Focus on your natural breathing pattern</p>
                        <p>3. When your mind wanders, gently bring it back to your breath</p>
                        <p>4. Continue for 10 minutes</p>
                      </>
                    )}
                    {selectedActivityData.id === 3 && (
                      <>
                        <p>1. Start with your toes and tense them for 5 seconds</p>
                        <p>2. Release and feel the relaxation</p>
                        <p>3. Move up through each muscle group</p>
                        <p>4. Complete the full body in 15 minutes</p>
                      </>
                    )}
                    {selectedActivityData.id === 4 && (
                      <>
                        <p>1. Grab a pen and paper or open a journal</p>
                        <p>2. Write down 3-5 things you're grateful for today</p>
                        <p>3. Explain why each one matters to you</p>
                        <p>4. Reflect on how this makes you feel</p>
                      </>
                    )}
                    {selectedActivityData.id === 5 && (
                      <>
                        <p>1. Step outside and find a peaceful walking route</p>
                        <p>2. Walk at a comfortable pace</p>
                        <p>3. Notice the sights, sounds, and sensations around you</p>
                        <p>4. Let your mind relax naturally</p>
                      </>
                    )}
                    {selectedActivityData.id === 6 && (
                      <>
                        <p>1. Start with some gentle stretches</p>
                        <p>2. Move through basic yoga poses slowly</p>
                        <p>3. Focus on your breath with each movement</p>
                        <p>4. End with a relaxing pose</p>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedActivity(null)}
                    className="flex-1 border-white/30 text-white hover:bg-white/10"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => handleCompleteActivity(selectedActivityData.id)}
                    className="flex-1 bg-white text-slate-900 hover:bg-slate-100 font-semibold"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Activity
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          // Activities Grid
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {wellnessActivities.map((activity, idx) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => handleActivityClick(activity.id)}
                className="cursor-pointer"
              >
                <Card className={`bg-gradient-to-br ${activity.color} border-0 overflow-hidden group hover:shadow-xl transition-all duration-300 h-full`}>
                  <CardContent className="p-6 text-white h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-4xl">{activity.icon}</div>
                      {completedActivities.includes(activity.id) && (
                        <Badge className="bg-white/30 text-white">✓ Done</Badge>
                      )}
                    </div>

                    <h3 className="text-lg font-bold mb-2 group-hover:translate-x-1 transition-transform">
                      {activity.title}
                    </h3>
                    <p className="text-white/80 text-sm mb-4 flex-1">
                      {activity.description}
                    </p>

                    <div className="flex items-center justify-between text-sm text-white/70 mb-4">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {activity.duration}
                      </span>
                      <Badge variant="outline" className="border-white/30 text-white/90">
                        {activity.difficulty}
                      </Badge>
                    </div>

                    <Button
                      className="w-full bg-white text-slate-900 hover:bg-slate-100 font-semibold group-hover:scale-105 transition-transform"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleActivityClick(activity.id);
                      }}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
