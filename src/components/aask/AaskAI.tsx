import { useState, useEffect } from 'react';
import { TopBar } from './TopBar';
import { LeftPanel } from './LeftPanel';
import { ChatWindow } from './ChatWindow';
import { RightSidebar } from './RightSidebar';
import { MoodJournalModal } from './MoodJournalModal';
import { useToast } from '@/hooks/use-toast';

export function AaskAI() {
  const [darkMode, setDarkMode] = useState(false);
  const [largeFont, setLargeFont] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const [moodJournalOpen, setMoodJournalOpen] = useState(false);
  const { toast } = useToast();

  // Apply dark mode to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Apply large font class to document
  useEffect(() => {
    if (largeFont) {
      document.documentElement.classList.add('large-font');
    } else {
      document.documentElement.classList.remove('large-font');
    }
  }, [largeFont]);

  // Browser notifications for wellness reminders
  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Set up wellness reminders
    const reminderInterval = setInterval(() => {
      if ('Notification' in window && Notification.permission === 'granted') {
        const reminders = [
          'Time for a mood check-in! How are you feeling?',
          'Take a moment for a breathing exercise',
          'Remember to practice gratitude today',
          'Consider taking a short walk for your mental health'
        ];
        
        const randomReminder = reminders[Math.floor(Math.random() * reminders.length)];
        
        new Notification('Aask AI Wellness Reminder', {
          body: randomReminder,
          icon: '/favicon/android/android-launchericon-192-192.png',
          badge: '/favicon/android/android-launchericon-96-96.png'
        });
      }
    }, 30 * 60 * 1000); // Every 30 minutes

    return () => clearInterval(reminderInterval);
  }, []);

  const handleEmergencyDetected = () => {
    setIsEmergencyMode(true);
    
    // Show emergency toast
    toast({
      title: "Emergency Support Available",
      description: "Crisis resources are highlighted in the sidebar. You're not alone.",
      variant: "destructive",
    });

    // Browser notification for emergency
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Aask AI - Emergency Support', {
        body: 'Crisis support resources are available. Please reach out for help.',
        icon: '/favicon/android/android-launchericon-192-192.png',
        requireInteraction: true
      });
    }
  };

  const handleEmotionChange = (emotion: string) => {
    setCurrentEmotion(emotion);
    
    // Show supportive toast based on emotion
    if (emotion === 'sad') {
      toast({
        title: "I notice you might be feeling down",
        description: "Remember, it's okay to not be okay. I'm here to support you.",
      });
    } else if (emotion === 'angry') {
      toast({
        title: "Feeling frustrated?",
        description: "Try the breathing exercises in the sidebar to help manage stress.",
      });
    } else if (emotion === 'happy') {
      toast({
        title: "Great to see you're feeling positive!",
        description: "Keep up the good energy. What's been going well for you?",
      });
    }
  };

  return (
    <div className={`min-h-screen bg-background text-foreground ${largeFont ? 'text-lg' : ''}`}>
      {/* Top Navigation Bar */}
      <TopBar
        darkMode={darkMode}
        onDarkModeToggle={() => setDarkMode(!darkMode)}
        largeFont={largeFont}
        onLargeFontToggle={() => setLargeFont(!largeFont)}
        currentEmotion={currentEmotion}
        isEmergencyMode={isEmergencyMode}
      />

      {/* Main Content Area */}
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Left Panel - Webcam & Emotion Detection */}
        <LeftPanel
          currentEmotion={currentEmotion}
          onEmotionChange={handleEmotionChange}
          onMoodJournalOpen={() => setMoodJournalOpen(true)}
          largeFont={largeFont}
        />

        {/* Center Panel - Chat Interface */}
        <ChatWindow
          currentEmotion={currentEmotion}
          largeFont={largeFont}
          onEmergencyDetected={handleEmergencyDetected}
        />

        {/* Right Panel - Resources & Mood Chart */}
        <RightSidebar
          largeFont={largeFont}
          currentEmotion={currentEmotion}
        />
      </div>

      {/* Mood Journal Modal */}
      <MoodJournalModal
        open={moodJournalOpen}
        onOpenChange={setMoodJournalOpen}
        largeFont={largeFont}
      />

      {/* Accessibility Styles */}
      <style jsx global>{`
        .large-font {
          font-size: 1.125rem;
        }
        
        .large-font h1 {
          font-size: 1.5rem;
        }
        
        .large-font h2 {
          font-size: 1.375rem;
        }
        
        .large-font h3 {
          font-size: 1.25rem;
        }
        
        .large-font button {
          font-size: 1rem;
        }
        
        .large-font input,
        .large-font textarea {
          font-size: 1rem;
        }

        /* Focus styles for accessibility */
        *:focus-visible {
          outline: 2px solid hsl(var(--ring));
          outline-offset: 2px;
        }

        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .border {
            border-width: 2px;
          }
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .animate-bounce,
          .animate-pulse {
            animation: none;
          }
        }

        /* Print styles */
        @media print {
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}