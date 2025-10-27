import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMoodEntry extends Document {
  userId: mongoose.Types.ObjectId;
  mood: 'happy' | 'calm' | 'anxious' | 'depressed' | 'neutral';
  intensity: number;  // 1-10 scale
  note?: string;
  emotion?: string;
  activities?: string[];
  timestamp: Date;
  isEmergency?: boolean;
}

interface IMoodEntryModel extends Model<IMoodEntry> {
  getAverageMood(userId: string, startDate: Date, endDate: Date): Promise<string | null>;
  detectEmergency(userId: string): Promise<boolean>;
}

const MoodEntrySchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mood: {
    type: String,
    enum: ['happy', 'calm', 'anxious', 'depressed', 'neutral'],
    required: true
  },
  intensity: {
    type: Number,
    min: 1,
    max: 10,
    required: true
  },
  note: {
    type: String
  },
  emotion: {
    type: String
  },
  activities: [{
    type: String
  }],
  timestamp: {
    type: Date,
    default: Date.now
  },
  isEmergency: {
    type: Boolean,
    default: false
  }
});

// Index for efficient querying
MoodEntrySchema.index({ userId: 1, timestamp: -1 });

// Method to calculate average mood for a time period
MoodEntrySchema.statics.getAverageMood = async function(userId: string, startDate: Date, endDate: Date) {
  const entries = await this.find({
    userId,
    timestamp: { $gte: startDate, $lte: endDate }
  });

  if (entries.length === 0) return null;

  const moodValues = {
    'happy': 5,
    'calm': 4,
    'neutral': 3,
    'anxious': 2,
    'depressed': 1
  };

  const totalValue = entries.reduce((sum: number, entry: IMoodEntry) => 
    sum + moodValues[entry.mood as keyof typeof moodValues], 0);
  const averageValue = totalValue / entries.length;

  // Convert back to mood string
  const moodRanges = [
    { value: 4.5, mood: 'happy' },
    { value: 3.5, mood: 'calm' },
    { value: 2.5, mood: 'neutral' },
    { value: 1.5, mood: 'anxious' },
    { value: 0, mood: 'depressed' }
  ] as const;

  return moodRanges.find(range => averageValue >= range.value)?.mood;
};

// Method to detect emergency situations based on mood patterns
MoodEntrySchema.statics.detectEmergency = async function(userId: string) {
  const recentEntries = await this.find({
    userId,
    timestamp: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
  }).sort({ timestamp: -1 });

  if (recentEntries.length < 3) return false;

  // Check for consistent very low mood or high anxiety
  const emergencyIndicators = recentEntries.slice(0, 3).every((entry: IMoodEntry) => 
    (entry.mood === 'depressed' && entry.intensity >= 8) ||
    (entry.mood === 'anxious' && entry.intensity >= 9)
  );

  return emergencyIndicators;
};

export const MoodEntry = mongoose.model<IMoodEntry, IMoodEntryModel>('MoodEntry', MoodEntrySchema);