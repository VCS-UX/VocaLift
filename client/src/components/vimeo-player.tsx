import { useEffect, useRef } from 'react';

interface VimeoPlayerProps {
  videoId: string;
  title?: string;
  autoplay?: boolean;
  loop?: boolean;
  onReady?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onEnd?: () => void;
  className?: string;
}

export function VimeoPlayer({ 
  videoId, 
  title = "Video", 
  autoplay = false, 
  loop = false,
  onReady,
  onPlay,
  onPause,
  onEnd,
  className = ""
}: VimeoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    // Load Vimeo Player API
    const script = document.createElement('script');
    script.src = 'https://player.vimeo.com/api/player.js';
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (iframeRef.current && (window as any).Vimeo) {
        const player = new (window as any).Vimeo.Player(iframeRef.current);
        
        // Setup event listeners
        if (onReady) player.on('loaded', onReady);
        if (onPlay) player.on('play', onPlay);
        if (onPause) player.on('pause', onPause);
        if (onEnd) player.on('ended', onEnd);
      }
    };

    return () => {
      document.body.removeChild(script);
    };
  }, [videoId, onReady, onPlay, onPause, onEnd]);

  const embedUrl = `https://player.vimeo.com/video/${videoId}?badge=0&autopause=0&player_id=0&app_id=58479${autoplay ? '&autoplay=1' : ''}${loop ? '&loop=1' : ''}`;

  return (
    <div className={`relative w-full ${className}`}>
      <div className="aspect-video">
        <iframe
          ref={iframeRef}
          src={embedUrl}
          className="w-full h-full rounded-lg"
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title={title}
        />
      </div>
    </div>
  );
}

// Helper function to extract video ID from Vimeo URL
export function extractVimeoId(url: string): string | null {
  const regex = /(?:vimeo\.com\/(?:.*#|.*\/videos\/)?|player\.vimeo\.com\/video\/)([0-9]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
}