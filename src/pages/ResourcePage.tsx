import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ARTICLES } from '@/data/resources';

export default function ResourcePage() {
  const { resourceId } = useParams();
  const navigate = useNavigate();

  const resource = ARTICLES.find(r => r.id === resourceId);

  useEffect(() => {
    if (resource) {
      // Redirect to YouTube directly for article resources
      window.location.href = resource.youtube;
    }
  }, [resource]);

  if (!resource) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Resource not found</h2>
          <p className="text-sm text-muted-foreground mt-2">We couldn't find that resource.</p>
          <div className="mt-4">
            <button onClick={() => navigate(-1)} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md">Back</button>
          </div>
        </div>
      </div>
    );
  }

  // Show a simple redirecting UI (you'll be redirected to YouTube)
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold">Opening: {resource.title}</h2>
        <p className="text-sm text-muted-foreground mt-2">Redirecting to YouTube...</p>
        <div className="mt-4">
          <a href={resource.youtube} target="_blank" rel="noreferrer" className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md">Open on YouTube</a>
        </div>
      </div>
    </div>
  );
}
