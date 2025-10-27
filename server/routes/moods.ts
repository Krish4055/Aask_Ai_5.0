import express from 'express';
import { MoodEntry } from '../models/MoodEntry';
import { authenticateToken } from '../middleware/auth';
import { AuthRequest } from '../types/auth';

const router = express.Router();

// Get all mood entries for a user
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    const entries = await MoodEntry.find({ userId: req.user.userId })
      .sort({ timestamp: -1 });
    
    // Check for emergency situations
    const isEmergency = await MoodEntry.detectEmergency(req.user.userId);
    
    res.json({ entries, isEmergency });
  } catch (error) {
    console.error('Error fetching mood entries:', error);
    res.status(500).json({ message: 'Error fetching mood entries' });
  }
});

// Create new mood entry
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    const { mood, intensity, note, emotion, activities } = req.body;
    
    if (!mood || !intensity) {
      return res.status(400).json({ message: 'Mood and intensity are required' });
    }
    
    if (intensity < 1 || intensity > 10) {
      return res.status(400).json({ message: 'Intensity must be between 1 and 10' });
    }

    const entry = new MoodEntry({
      userId: req.user.userId,
      mood,
      intensity,
      note,
      emotion,
      activities
    });
    
    await entry.save();

    // Check for emergency situations after adding new entry
    const isEmergency = await MoodEntry.detectEmergency(req.user.userId);
    
    res.status(201).json({ entry, isEmergency });
  } catch (error) {
    console.error('Error creating mood entry:', error);
    res.status(500).json({ message: 'Error creating mood entry' });
  }
});

// Get mood entries by date range with analytics
router.get('/range', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    const entries = await MoodEntry.find({
      userId: req.user.userId,
      timestamp: {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string)
      }
    }).sort({ timestamp: -1 });

    // Calculate average mood for the period
    const averageMood = await MoodEntry.getAverageMood(
      req.user.userId,
      new Date(startDate as string),
      new Date(endDate as string)
    );

    // Get most common activities
    const activities = entries.reduce((acc: Record<string, number>, entry) => {
      entry.activities?.forEach(activity => {
        acc[activity] = (acc[activity] || 0) + 1;
      });
      return acc;
    }, {});

    const sortedActivities = Object.entries(activities)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([activity]) => activity);

    res.json({
      entries,
      analytics: {
        averageMood,
        totalEntries: entries.length,
        topActivities: sortedActivities
      }
    });
  } catch (error) {
    console.error('Error fetching mood entries:', error);
    res.status(500).json({ message: 'Error fetching mood entries' });
  }
});

// Get mood summary for different time periods
router.get('/summary', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const now = new Date();
    const dayStart = new Date(now.setHours(0, 0, 0, 0));
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    const monthStart = new Date(now.setDate(1));

    const [dailyMood, weeklyMood, monthlyMood] = await Promise.all([
      MoodEntry.getAverageMood(req.user.userId, dayStart, now),
      MoodEntry.getAverageMood(req.user.userId, weekStart, now),
      MoodEntry.getAverageMood(req.user.userId, monthStart, now)
    ]);

    res.json({
      daily: dailyMood,
      weekly: weeklyMood,
      monthly: monthlyMood
    });
  } catch (error) {
    console.error('Error fetching mood summary:', error);
    res.status(500).json({ message: 'Error fetching mood summary' });
  }
});

// Delete mood entry
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    const entry = await MoodEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });
    if (!entry) {
      return res.status(404).json({ message: 'Mood entry not found' });
    }
    res.json({ message: 'Mood entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting mood entry:', error);
    res.status(500).json({ message: 'Error deleting mood entry' });
  }
});

export default router;