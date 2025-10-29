import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Camera,
  MessageCircle,
  BookOpen,
  Heart,
  TrendingUp,
  Calendar,
  Zap,
  AlertCircle,
  CheckCircle,
  Flame,
} from 'lucide-react';

interface StatCard {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatCard[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Update time
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    
    // Load stats from localStorage
    const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
    const today = new Date().toDateString();
    const todayEntries = entries.filter((e: any) => new Date(e.date).toDateString() === today);
    
    setStats([
      {
        title: 'Total Entries',
        value: entries.length,
        icon: <BookOpen className="w-5 h-5" />,
        color: 'from-blue-500 to-cyan-500',
      },
      {
        title: 'Current Streak',
        value: calculateStreak(entries),
        icon: <Flame className="w-5 h-5" />,
        color: 'from-orange-500 to-red-500',
      },
      {
        title: 'Weekly Average',
        value: calculateWeeklyAverage(entries),
        icon: <TrendingUp className="w-5 h-5" />,
        color: 'from-green-500 to-emerald-500',
      },
      {
        title: 'Last Check-in',
        value: entries.length > 0 ? 'Today' : 'Never',
        icon: <Calendar className="w-5 h-5" />,
        color: 'from-purple-500 to-pink-500',
      },
    ]);

    return () => clearInterval(timer);
  }, []);

  const calculateStreak = (entries: any[]) => {
    if (entries.length === 0) return 0;
    
    let streak = 0;
    let currentDate = new Date();
    
    for (let i = 0; i < 365; i++) {
      const dateStr = currentDate.toDateString();
      const hasEntry = entries.some((e: any) => new Date(e.date).toDateString() === dateStr);
      
      if (hasEntry) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const calculateWeeklyAverage = (entries: any[]) => {
    if (entries.length === 0) return 0;
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const weekEntries = entries.filter((e: any) => new Date(e.date) >= weekAgo);
    if (weekEntries.length === 0) return 0;
    
    const sum = weekEntries.reduce((acc: number, e: any) => acc + (e.moodRating || 5), 0);
    return (sum / weekEntries.length).toFixed(1);
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatDate = () => {
    return currentTime.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const heroVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6, delay: 0.3 },
    },
    hover: {
      scale: 1.02,
      transition: { duration: 0.3 },
    },
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Welcome Header */}
        <motion.div
          className="px-8 pt-8 pb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-white mb-2">
            {getGreeting()},
          </h1>
          <p className="text-slate-400 text-lg mb-1">{formatDate()}</p>
          <p className="text-slate-300">
            Welcome back to your wellness journey. How are you feeling today?
          </p>
        </motion.div>

        {/* Main Content */}
        <div className="px-8 pb-8">
        {/* Statistics Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {stats.map((stat, idx) => (
            <motion.div key={idx} variants={itemVariants}>
              <Card className="bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-colors cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} bg-opacity-10`}>
                      <div className={`text-${stat.color.split('-')[1]}-400`}>
                        {stat.icon}
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-white">
                      {stat.value}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm">{stat.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Face Recognition Hero Card */}
        <motion.div
          className="mb-8"
          variants={heroVariants}
          initial="hidden"
          animate="visible"
          whileHover="hover"
        >
          <div className="relative group">
            {/* Animated Border Glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
            
            {/* Card Content */}
            <Card className="relative bg-gradient-to-br from-slate-800 to-slate-900 border-0 overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
              
              <CardContent className="pt-8 pb-8 px-8 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    {/* Badge */}
                    <Badge className="mb-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 animate-pulse">
                      ⭐ CORE FEATURE
                    </Badge>

                    {/* Content */}
                    <h2 className="text-3xl font-bold text-white mb-2">
                      AI Face Recognition
                    </h2>
                    <p className="text-slate-300 mb-6 max-w-md">
                      Let our AI read your emotions through facial analysis in real-time. Get instant insights into your emotional state.
                    </p>

                    {/* Features */}
                    <div className="flex flex-wrap gap-3 mb-6">
                      <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
                        ⚡ Real-time Analysis
                      </Badge>
                      <Badge variant="outline" className="border-green-500/50 text-green-400">
                        ✓ Most Accurate
                      </Badge>
                      <Badge variant="outline" className="border-purple-500/50 text-purple-400">
                        🎯 AI Powered
                      </Badge>
                    </div>

                    {/* CTA Button */}
                    <Button
                      onClick={() => navigate('/face-recognition')}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold px-8 py-6 rounded-lg text-lg transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/50"
                    >
                      <Camera className="w-5 h-5 mr-2" />
                      Start Recognition
                    </Button>
                  </div>

                  {/* Icon Section */}
                  <motion.div
                    className="hidden lg:flex items-center justify-center ml-8"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <div className="relative w-40 h-40">
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full blur-2xl"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Camera className="w-24 h-24 text-cyan-400" />
                      </div>
                      {/* Floating emotion indicators */}
                      <motion.div
                        className="absolute top-0 right-0 text-3xl"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                      >
                        😊
                      </motion.div>
                      <motion.div
                        className="absolute bottom-0 left-0 text-3xl"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                      >
                        😢
                      </motion.div>
                    </div>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Action Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Talk to AI Card */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -4 }}
            onClick={() => navigate('/chat')}
            className="cursor-pointer"
          >
            <Card className="bg-slate-800/50 border-slate-700 hover:border-purple-500/50 transition-all duration-300 h-full group">
              <CardContent className="pt-6">
                <div className="p-4 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 mb-4 group-hover:from-purple-500/20 group-hover:to-pink-500/20 transition-colors">
                  <MessageCircle className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Talk to AI</h3>
                <p className="text-slate-400 mb-4">
                  Chat with your AI mental health companion for support and guidance.
                </p>
                <Button
                  variant="outline"
                  className="w-full border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
                >
                  Start Chat
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Mood Journal Card */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -4 }}
            onClick={() => navigate('/mood-journal')}
            className="cursor-pointer"
          >
            <Card className="bg-slate-800/50 border-slate-700 hover:border-orange-500/50 transition-all duration-300 h-full group">
              <CardContent className="pt-6">
                <div className="p-4 rounded-lg bg-gradient-to-br from-orange-500/10 to-pink-500/10 mb-4 group-hover:from-orange-500/20 group-hover:to-pink-500/20 transition-colors">
                  <BookOpen className="w-8 h-8 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Mood Journal</h3>
                <p className="text-slate-400 mb-4">
                  Log your daily mood and thoughts to track your emotional journey.
                </p>
                <Button
                  variant="outline"
                  className="w-full border-orange-500/50 text-orange-400 hover:bg-orange-500/10"
                >
                  Write Entry
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Wellness Activities Card */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -4 }}
            onClick={() => navigate('/wellness')}
            className="cursor-pointer"
          >
            <Card className="bg-slate-800/50 border-slate-700 hover:border-green-500/50 transition-all duration-300 h-full group">
              <CardContent className="pt-6">
                <div className="p-4 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 mb-4 group-hover:from-green-500/20 group-hover:to-emerald-500/20 transition-colors">
                  <Heart className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Wellness</h3>
                <p className="text-slate-400 mb-4">
                  Practice mindfulness and breathing exercises for mental wellness.
                </p>
                <Button
                  variant="outline"
                  className="w-full border-green-500/50 text-green-400 hover:bg-green-500/10"
                >
                  Explore
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Bottom Message */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="text-slate-400 text-lg mb-2">
            💚 Your mental health matters
          </p>
          <p className="text-slate-500 text-sm">
            Remember, seeking help is a sign of strength, not weakness.
          </p>
        </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
