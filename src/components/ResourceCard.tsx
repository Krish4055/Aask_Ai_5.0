import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ResourceCard({ resource }: { resource: { id: string; title: string; category?: string; readTime?: string } }) {
  const navigate = useNavigate();

  const handleOpen = () => {
    navigate(`/resource/${encodeURIComponent(resource.id)}`);
  };

  return (
    <div onClick={handleOpen} className="p-3 rounded-lg border bg-background hover:bg-accent transition-colors cursor-pointer">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-medium text-sm">{resource.title}</h4>
          <div className="flex items-center space-x-2 mt-1">
            {resource.category && <span className="text-xs text-muted-foreground">{resource.category}</span>}
            {resource.readTime && <span className="text-xs text-muted-foreground">{resource.readTime}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
