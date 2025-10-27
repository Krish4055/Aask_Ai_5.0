import React, { useMemo, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MEDITATIONS } from '@/data/resources';

function getYouTubeEmbed(url: string) {
  try {
    const u = new URL(url);
    const v = u.searchParams.get('v');
    if (v) return `https://www.youtube.com/embed/${v}?autoplay=1&rel=0`;
    const parts = u.pathname.split('/').filter(Boolean);
    const id = parts[parts.length - 1];
    return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  } catch (e) {
    return url;
  }
}

export default function MeditationPage() {
  const { meditationId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const video = useMemo(() => MEDITATIONS.find(m => m.id === meditationId), [meditationId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [meditationId]);

  if (!video) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Meditation not found</h2>
          <p className="text-sm text-muted-foreground mt-2">We couldn't find that meditation.</p>
          <div className="mt-4">
            <button onClick={() => navigate(-1)} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md">Back</button>
          </div>
        </div>
      </div>
    );
  }

  const embedUrl = getYouTubeEmbed(video.youtube);

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6">
          <h1 className="text-2xl font-bold">{video.title}</h1>
          <p className="text-sm text-muted-foreground mt-2">{''}</p>

          <div className="mt-6">
            {loading ? (
              <div className="w-full aspect-video bg-black flex items-center justify-center text-white">Loading...</div>
            ) : (
              <div className="w-full aspect-video bg-black">
                <iframe
                  title={video.title}
                  src={embedUrl}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-between">
            <button onClick={() => navigate(-1)} className="px-4 py-2 rounded-md border border-border text-sm">Back to Resources</button>
            <a href={video.youtube} target="_blank" rel="noreferrer" className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md text-sm">Open on YouTube</a>
          </div>
        </div>
      </div>
    </div>
  );
}
