import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function MeditationCard({ video }: { video: { id: string; title: string; channel?: string; duration?: string } }) {
  const navigate = useNavigate();

  const handleOpen = () => {
    navigate(`/meditation/${encodeURIComponent(video.id)}`);
  };

  return (
    <div onClick={handleOpen} className="p-3 rounded-lg border bg-background hover:bg-accent transition-colors cursor-pointer flex items-center gap-3">
      <div className="text-2xl">🧘‍♀️</div>
      <div className="flex-1">
        <h4 className="font-medium text-sm">{video.title}</h4>
        <div className="flex items-center space-x-2 mt-1 text-xs text-muted-foreground">
          {video.channel && <span>{video.channel}</span>}
          {video.duration && <span>{video.duration}</span>}
        </div>
      </div>
    </div>
  );
}
