import { useEffect, useRef } from "react";

interface PitchOverlayProps {
  isActive: boolean;
  type: 'reference' | 'live';
}

export default function PitchOverlay({ isActive, type }: PitchOverlayProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!isActive) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const svg = svgRef.current;
    if (!svg) return;

    const paths = svg.querySelectorAll('path');
    
    const animate = () => {
      const time = Date.now() * 0.001;
      
      paths.forEach((path, index) => {
        const baseY = 200 + index * 20;
        const amplitude = 30 + Math.sin(time + index) * 20;
        const frequency = 0.02 + index * 0.01;
        
        let pathData = `M 50 ${baseY}`;
        
        for (let x = 50; x <= 750; x += 20) {
          const y = baseY + Math.sin(time * 2 + x * frequency) * amplitude;
          pathData += ` Q ${x - 10} ${y} ${x} ${y}`;
        }
        
        path.setAttribute('d', pathData);
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="pitch-overlay">
      <svg 
        ref={svgRef}
        className="w-full h-full" 
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid slice"
      >
        <path 
          stroke={type === 'reference' ? 'hsl(195, 100%, 50%)' : 'hsl(152, 100%, 50%)'} 
          strokeWidth="3" 
          fill="none" 
          className="animate-pulse"
        />
        <path 
          stroke={type === 'reference' ? 'hsl(258, 84%, 68%)' : 'hsl(320, 100%, 50%)'} 
          strokeWidth="2" 
          fill="none" 
          opacity="0.7"
        />
      </svg>
    </div>
  );
}
