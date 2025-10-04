import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Heart, 
  Phone, 
  BookOpen, 
  Play, 
  ExternalLink,
  Wind,
  Brain,
  Lightbulb,
  TrendingUp,
  Calendar,
  Star
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface RightSidebarProps {
  largeFont: boolean;
  currentEmotion: string;
}

// Mock mood data for the chart
const moodData = [
  { date: '12/1', mood: 6, stress: 4 },
  { date: '12/2', mood: 7, stress: 3 },
  { date: '12/3', mood: 5, stress: 6 },
  { date: '12/4', mood: 8, stress: 2 },
  { date: '12/5', mood: 6, stress: 5 },
  { date: '12/6', mood: 9, stress: 1 },
  { date: '12/7', mood: 7, stress: 3 },
];

const crisisResources = [
  {
    name: 'National Suicide Prevention Lifeline',
    number: '988',
    description: '24/7 crisis support',
    urgent: true
  },
  {
    name: 'Crisis Text Line',
    number: 'Text HOME to 741741',
    description: 'Free 24/7 crisis counseling',
    urgent: true
  },
  {
    name: 'SAMHSA National Helpline',
    number: '1-800-662-4357',
    description: 'Mental health & substance abuse',
    urgent: false
  },
  {
    name: 'National Domestic Violence Hotline',
    number: '1-800-799-7233',
    description: '24/7 confidential support',
    urgent: false
  }
];

const wellnessExercises = [
  {
    id: 1,
    title: '4-7-8 Breathing',
    description: 'Calming breath technique',
    duration: '3 min',
    icon: Wind,
    category: 'breathing'
  },
  {
    id: 2,
    title: '5-4-3-2-1 Grounding',
    description: 'Mindfulness grounding exercise',
    duration: '5 min',
    icon: Brain,
    category: 'mindfulness'
  },
  {
    id: 3,
    title: 'Gratitude Reflection',
    description: 'List 3 things you\'re grateful for',
    duration: '2 min',
    icon: Heart,
    category: 'gratitude'
  },
  {
    id: 4,
    title: 'Progressive Muscle Relaxation',
    description: 'Tension and release technique',
    duration: '10 min',
    icon: Star,
    category: 'relaxation'
  }
];

const articles = [
  {
    title: 'Understanding Anxiety: A Beginner\'s Guide',
    category: 'Anxiety',
    readTime: '5 min',
    url: '#'
  },
  {
    title: 'Sleep Hygiene: Better Rest for Better Mental Health',
    category: 'Sleep',
    readTime: '7 min',
    url: '#'
  },
  {
    title: 'Mindfulness in Daily Life',
    category: 'Mindfulness',
    readTime: '4 min',
    url: '#'
  },
  {
    title: 'Building Resilience Through Difficult Times',
    category: 'Resilience',
    readTime: '6 min',
    url: '#'
  }
];

const meditationVideos = [
  {
    title: '10-Minute Morning Meditation',
    channel: 'Headspace',
    duration: '10:00',
    thumbnail: '🧘‍♀️'
  },
  {
    title: 'Anxiety Relief Guided Meditation',
    channel: 'Calm',
    duration: '15:00',
    thumbnail: '🌊'
  },
  {
    title: 'Sleep Stories for Better Rest',
    channel: 'Insight Timer',
    duration: '20:00',
    thumbnail: '🌙'
  }
];

export function RightSidebar({ largeFont, currentEmotion }: RightSidebarProps) {
  const [activeExercise, setActiveExercise] = useState<number | null>(null);
  const [highlightedResource, setHighlightedResource] = useState<string | null>(null);

  const startExercise = (exerciseId: number) => {
    setActiveExercise(exerciseId);
    // Simulate exercise completion
    setTimeout(() => {
      setActiveExercise(null);
    }, 3000);
  };

  const highlightResource = (resourceName: string) => {
    setHighlightedResource(resourceName);
    setTimeout(() => {
      setHighlightedResource(null);
    }, 5000);
  };

  return (
    <div className="w-80 border-l bg-background/50">
      <Tabs defaultValue="resources" className="h-full flex flex-col">
        <div className="border-b p-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="resources" className="text-xs">Resources</TabsTrigger>
            <TabsTrigger value="exercises" className="text-xs">Exercises</TabsTrigger>
            <TabsTrigger value="mood" className="text-xs">Mood</TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-hidden">
          {/* Resources Tab */}
          <TabsContent value="resources" className="h-full m-0">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                {/* Crisis Resources */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center text-red-600 ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <Phone className="w-4 h-4 mr-2" />
                      Crisis Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {crisisResources.map((resource, index) => (
                      <div 
                        key={index}
                        className={`p-3 rounded-lg border transition-colors ${
                          highlightedResource === resource.name 
                            ? 'bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800' 
                            : 'bg-background'
                        } ${resource.urgent ? 'border-red-200' : 'border-border'}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className={`font-medium ${largeFont ? 'text-base' : 'text-sm'}`}>
                              {resource.name}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-1">
                              {resource.description}
                            </p>
                            <div className="mt-2">
                              <Badge 
                                variant={resource.urgent ? "destructive" : "secondary"}
                                className="text-xs"
                              >
                                {resource.number}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Articles */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <BookOpen className="w-4 h-4 mr-2" />
                      Helpful Articles
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {articles.map((article, index) => (
                      <div key={index} className="p-3 rounded-lg border bg-background hover:bg-accent transition-colors cursor-pointer">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className={`font-medium ${largeFont ? 'text-base' : 'text-sm'}`}>
                              {article.title}
                            </h4>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {article.category}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {article.readTime}
                              </span>
                            </div>
                          </div>
                          <ExternalLink className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Meditation Videos */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <Play className="w-4 h-4 mr-2" />
                      Meditation Videos
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {meditationVideos.map((video, index) => (
                      <div key={index} className="p-3 rounded-lg border bg-background hover:bg-accent transition-colors cursor-pointer">
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl">{video.thumbnail}</div>
                          <div className="flex-1">
                            <h4 className={`font-medium ${largeFont ? 'text-base' : 'text-sm'}`}>
                              {video.title}
                            </h4>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-xs text-muted-foreground">
                                {video.channel}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {video.duration}
                              </span>
                            </div>
                          </div>
                          <Play className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Exercises Tab */}
          <TabsContent value="exercises" className="h-full m-0">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <Lightbulb className="w-4 h-4 mr-2" />
                      Wellness Exercises
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {wellnessExercises.map((exercise) => {
                      const IconComponent = exercise.icon;
                      const isActive = activeExercise === exercise.id;
                      
                      return (
                        <div 
                          key={exercise.id}
                          className={`p-4 rounded-lg border transition-colors ${
                            isActive ? 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800' : 'bg-background'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3">
                              <div className={`p-2 rounded-lg ${
                                isActive ? 'bg-blue-500 text-white' : 'bg-accent'
                              }`}>
                                <IconComponent className="w-4 h-4" />
                              </div>
                              <div className="flex-1">
                                <h4 className={`font-medium ${largeFont ? 'text-base' : 'text-sm'}`}>
                                  {exercise.title}
                                </h4>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {exercise.description}
                                </p>
                                <Badge variant="outline" className="text-xs mt-2">
                                  {exercise.duration}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          {isActive ? (
                            <div className="mt-3 space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span>Exercise in progress...</span>
                                <span>3:00</span>
                              </div>
                              <Progress value={66} className="h-2" />
                            </div>
                          ) : (
                            <Button 
                              size="sm" 
                              className="w-full mt-3"
                              onClick={() => startExercise(exercise.id)}
                            >
                              Start Exercise
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>

                {/* Quick Tips */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <Brain className="w-4 h-4 mr-2" />
                      Quick Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                      <p className="text-sm text-green-800 dark:text-green-200">
                        💡 Take 3 deep breaths when feeling overwhelmed
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        🌱 Practice gratitude daily for better mental health
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800">
                      <p className="text-sm text-purple-800 dark:text-purple-200">
                        🚶‍♀️ A 10-minute walk can boost your mood
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Mood Tab */}
          <TabsContent value="mood" className="h-full m-0">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                {/* Current Mood */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <Heart className="w-4 h-4 mr-2" />
                      Current State
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-center">
                      <div className="text-4xl mb-2">
                        {currentEmotion === 'happy' ? '😊' : 
                         currentEmotion === 'sad' ? '😢' :
                         currentEmotion === 'angry' ? '😠' :
                         currentEmotion === 'surprised' ? '😲' : '😐'}
                      </div>
                      <p className={`font-medium capitalize ${largeFont ? 'text-base' : 'text-sm'}`}>
                        {currentEmotion}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Mood Chart */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      7-Day Mood Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={moodData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis domain={[0, 10]} />
                          <Tooltip />
                          <Line 
                            type="monotone" 
                            dataKey="mood" 
                            stroke="#22c55e" 
                            strokeWidth={2}
                            name="Mood"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="stress" 
                            stroke="#ef4444" 
                            strokeWidth={2}
                            name="Stress"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center space-x-4 mt-2 text-xs">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-1" />
                        <span>Mood</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-red-500 rounded-full mr-1" />
                        <span>Stress</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Entries */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className={`flex items-center ${largeFont ? 'text-lg' : 'text-base'}`}>
                      <Calendar className="w-4 h-4 mr-2" />
                      Recent Entries
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-lg border bg-background">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Today</span>
                        <span className="text-xs text-muted-foreground">2:30 PM</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        "Feeling more optimistic today. Had a good conversation with a friend."
                      </p>
                      <div className="flex items-center mt-2">
                        <span className="text-lg mr-2">😊</span>
                        <Badge variant="outline" className="text-xs">Happy</Badge>
                      </div>
                    </div>
                    
                    <div className="p-3 rounded-lg border bg-background">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Yesterday</span>
                        <span className="text-xs text-muted-foreground">6:45 PM</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        "Work was stressful but I managed to complete my breathing exercise."
                      </p>
                      <div className="flex items-center mt-2">
                        <span className="text-lg mr-2">😐</span>
                        <Badge variant="outline" className="text-xs">Neutral</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}