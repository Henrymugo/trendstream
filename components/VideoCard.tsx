import React from 'react';
import { VideoItem, Platform } from '../types';

interface VideoCardProps {
  video: VideoItem;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const getPlatformColor = (p: string | Platform) => {
    switch (p) {
      case Platform.YOUTUBE: return 'text-red-500';
      case Platform.TIKTOK: return 'text-pink-500';
      case Platform.INSTAGRAM: return 'text-purple-500';
      case Platform.TWITTER: return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const getPlatformIcon = (p: string | Platform) => {
    // Simple emojis as requested
    switch (p) {
      case Platform.YOUTUBE: return '▶️';
      case Platform.TIKTOK: return '🎵';
      case Platform.INSTAGRAM: return '📸';
      case Platform.TWITTER: return '🐦';
      default: return '📺';
    }
  };

  return (
    <a 
      href={video.videoUrl} 
      target="_blank" 
      rel="noopener noreferrer"
      className="group block bg-slate-800/50 rounded-2xl overflow-hidden hover:bg-slate-800 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-500/10 border border-slate-700/50"
    >
      <div className="aspect-video w-full overflow-hidden relative">
        <img 
          src={video.thumbnailUrl} 
          alt={video.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-semibold text-white flex items-center gap-1">
          {getPlatformIcon(video.platform)}
          {video.platform}
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <span className="inline-block px-2 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-xs font-medium border border-indigo-500/20">
            {video.category}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            👁️ {video.views}
          </span>
        </div>
        <h3 className="text-lg font-bold text-slate-100 leading-tight mb-2 line-clamp-2 group-hover:text-indigo-400 transition-colors">
          {video.title}
        </h3>
        <p className="text-sm text-slate-400 line-clamp-2">
          {video.description}
        </p>
      </div>
    </a>
  );
};