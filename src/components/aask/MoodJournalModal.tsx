import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, Heart, Brain, Zap, Coffee, Moon } from 'lucide-react';

interface MoodJournalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  largeFont: boolean;
}

const moodEmojis = [
  { value: 1, emoji: '😢', label: 'Very Sad' },
  { value: 2, emoji: '😕', label: 'Sad' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😊', label: 'Happy' },
  { value: 6, emoji: '😄', label: 'Very Happy' },
  { value: 7, emoji: '🤩', label: 'Excellent' }
];

const stressLevels = [
  { value: 1, label: 'Very Low', color: 'bg-green-500' },
  { value: 2, label: 'Low', color: 'bg-green-400' },
  { value: 3, label: 'Moderate', color: 'bg-yellow-400' },
  { value: 4, label: 'High', color: 'bg-orange-400' },
  { value: 5, label: 'Very High', color: 'bg-red-500' }
];

const activities = [
  'Work', 'Exercise', 'Social', 'Family', 'Hobbies', 'Rest', 'Study', 'Travel'
];

const emotions = [
  'Grateful', 'Anxious', 'Excited', 'Tired', 'Motivated', 'Lonely', 'Peaceful', 'Overwhelmed'
];

export function MoodJournalModal({ open, onOpenChange, largeFont }: MoodJournalModalProps) {
  const [mood, setMood] = useState([4]);
  const [stress, setStress] = useState([3]);
  const [energy, setEnergy] = useState([3]);
  const [sleep, setSleep] = useState([7]);
  const [note, setNote] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [gratitude, setGratitude] = useState('');

  const handleSave = () => {
    const entry = {
      date: new Date().toISOString(),
      mood: mood[0],
      stress: stress[0],
      energy: energy[0],
      sleep: sleep[0],
      note,
      activities: selectedActivities,
      emotions: selectedEmotions,
      gratitude
    };

    // In a real app, this would save to a database
    console.log('Mood journal entry:', entry);
    
    // Reset form
    setMood([4]);
    setStress([3]);
    setEnergy([3]);
    setSleep([7]);
    setNote('');
    setSelectedActivities([]);
    setSelectedEmotions([]);
    setGratitude('');
    
    onOpenChange(false);
  };

  const toggleActivity = (activity: string) => {
    setSelectedActivities(prev => 
      prev.includes(activity) 
        ? prev.filter(a => a !== activity)
        : [...prev, activity]
    );
  };

  const toggleEmotion = (emotion: string) => {
    setSelectedEmotions(prev => 
      prev.includes(emotion) 
        ? prev.filter(e => e !== emotion)
        : [...prev, emotion]
    );
  };

  const currentMoodEmoji = moodEmojis.find(m => m.value === mood[0]) || moodEmojis[3];
  const currentStressLevel = stressLevels.find(s => s.value === stress[0]) || stressLevels[2];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className={`flex items-center ${largeFont ? 'text-xl' : 'text-lg'}`}>
            <Heart className="w-5 h-5 mr-2 text-red-500" />
            Daily Mood Journal
          </DialogTitle>
          <DialogDescription>
            Take a moment to reflect on your day and track your mental wellness.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Date */}
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>

          {/* Mood Slider */}
          <div className="space-y-3">
            <Label className={`flex items-center ${largeFont ? 'text-base' : 'text-sm'}`}>
              <span className="text-2xl mr-2">{currentMoodEmoji.emoji}</span>
              Overall Mood: {currentMoodEmoji.label}
            </Label>
            <Slider
              value={mood}
              onValueChange={setMood}
              max={7}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Very Sad</span>
              <span>Excellent</span>
            </div>
          </div>

          {/* Stress Level */}
          <div className="space-y-3">
            <Label className={`flex items-center ${largeFont ? 'text-base' : 'text-sm'}`}>
              <Brain className="w-4 h-4 mr-2" />
              Stress Level: {currentStressLevel.label}
            </Label>
            <Slider
              value={stress}
              onValueChange={setStress}
              max={5}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Very Low</span>
              <span>Very High</span>
            </div>
          </div>

          {/* Energy Level */}
          <div className="space-y-3">
            <Label className={`flex items-center ${largeFont ? 'text-base' : 'text-sm'}`}>
              <Zap className="w-4 h-4 mr-2" />
              Energy Level: {energy[0]}/5
            </Label>
            <Slider
              value={energy}
              onValueChange={setEnergy}
              max={5}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Very Low</span>
              <span>Very High</span>
            </div>
          </div>

          {/* Sleep Hours */}
          <div className="space-y-3">
            <Label className={`flex items-center ${largeFont ? 'text-base' : 'text-sm'}`}>
              <Moon className="w-4 h-4 mr-2" />
              Sleep Last Night: {sleep[0]} hours
            </Label>
            <Slider
              value={sleep}
              onValueChange={setSleep}
              max={12}
              min={0}
              step={0.5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 hours</span>
              <span>12 hours</span>
            </div>
          </div>

          {/* Activities */}
          <div className="space-y-3">
            <Label className={largeFont ? 'text-base' : 'text-sm'}>
              What did you do today? (Select all that apply)
            </Label>
            <div className="flex flex-wrap gap-2">
              {activities.map((activity) => (
                <Badge
                  key={activity}
                  variant={selectedActivities.includes(activity) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-accent"
                  onClick={() => toggleActivity(activity)}
                >
                  {activity}
                </Badge>
              ))}
            </div>
          </div>

          {/* Emotions */}
          <div className="space-y-3">
            <Label className={largeFont ? 'text-base' : 'text-sm'}>
              How did you feel today? (Select all that apply)
            </Label>
            <div className="flex flex-wrap gap-2">
              {emotions.map((emotion) => (
                <Badge
                  key={emotion}
                  variant={selectedEmotions.includes(emotion) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-accent"
                  onClick={() => toggleEmotion(emotion)}
                >
                  {emotion}
                </Badge>
              ))}
            </div>
          </div>

          {/* Gratitude */}
          <div className="space-y-3">
            <Label htmlFor="gratitude" className={largeFont ? 'text-base' : 'text-sm'}>
              What are you grateful for today?
            </Label>
            <Textarea
              id="gratitude"
              placeholder="I'm grateful for..."
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
              className={largeFont ? 'text-base' : 'text-sm'}
            />
          </div>

          {/* Daily Note */}
          <div className="space-y-3">
            <Label htmlFor="note" className={largeFont ? 'text-base' : 'text-sm'}>
              Additional thoughts or reflections
            </Label>
            <Textarea
              id="note"
              placeholder="How was your day? Any thoughts, feelings, or experiences you'd like to record..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              className={largeFont ? 'text-base' : 'text-sm'}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Entry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}