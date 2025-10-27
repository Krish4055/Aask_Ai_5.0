import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const EXERCISES: Record<string, { title: string; description: string; youtubeUrl: string }> = {
  '4-7-8-breathing': {
    title: '4-7-8 Breathing',
    description: 'A calming breathing technique to reduce anxiety and help you relax.',
    youtubeUrl: 'https://www.youtube.com/watch?v=Uxbdx-SeOOo',
  },
  '5-4-3-2-1-grounding': {
    title: '5-4-3-2-1 Grounding',
    description: "A grounding exercise to bring you back to the present using your five senses.",
    youtubeUrl: 'https://www.youtube.com/watch?v=30VMIEmA114',
  },
  'gratitude-reflection': {
    title: 'Gratitude Reflection',
    description: 'A short gratitude reflection to reframe your mindset with appreciation.',
    youtubeUrl: 'https://www.youtube.com/watch?v=9A6VxTqgY10',
  },
};

function getYouTubeEmbed(url: string) {
  try {
    const u = new URL(url);
    const v = u.searchParams.get('v');
    if (v) return `https://www.youtube.com/embed/${v}?autoplay=1&rel=0`;
    // fallback to path (short url or embed)
    const parts = u.pathname.split('/').filter(Boolean);
    const id = parts[parts.length - 1];
    return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  } catch (e) {
    return url;
  }
}

export default function ExercisePage() {
  const { exerciseName } = useParams();
  const navigate = useNavigate();

  const key = exerciseName ? decodeURIComponent(exerciseName) : '';

  const exercise = useMemo(() => EXERCISES[key], [key]);

  if (!exercise) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Exercise not found</h2>
          <p className="text-sm text-muted-foreground mt-2">We couldn\'t find that exercise.</p>
          <div className="mt-4">
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md"
            >
              Back to Exercises
            </button>
          </div>
        </div>
      </div>
    );
  }

  const embedUrl = getYouTubeEmbed(exercise.youtubeUrl);

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6">
          <h1 className="text-2xl font-bold">{exercise.title}</h1>
          <p className="text-sm text-muted-foreground mt-2">{exercise.description}</p>
          <div className="mt-6">
            <div className="w-full aspect-video bg-black">
              <iframe
                title={exercise.title}
                src={embedUrl}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 rounded-md border border-border text-sm"
            >
              Back to Exercises
            </button>
            <a
              href={exercise.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md text-sm"
            >
              Open on YouTube
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
