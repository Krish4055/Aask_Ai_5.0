import React from 'react';
import { useNavigate } from 'react-router-dom';

type Exercise = {
  id: string;
  title: string;
  description?: string;
};

export default function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const navigate = useNavigate();

  const handleStart = () => {
    // navigate to route with exercise id (use encodeURIComponent to be safe)
    navigate(`/exercise/${encodeURIComponent(exercise.id)}`);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{exercise.title}</h3>
          {exercise.description && (
            <p className="text-sm text-muted-foreground mt-1">{exercise.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={handleStart}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:opacity-95 transition"
        >
          Start Exercise
        </button>
        <button
          onClick={() => alert('More info coming soon')}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Details
        </button>
      </div>
    </div>
  );
}
