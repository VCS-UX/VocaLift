import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";

interface AudioVisualizerProps {
  isRecording: boolean;
  pitch: number;
}

export default function AudioVisualizer({ isRecording, pitch }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [particles, setParticles] = useState<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    size: number;
    life: number;
  }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isRecording) {
        // Create new particles based on pitch
        const newParticles = [];
        for (let i = 0; i < 5; i++) {
          const pitchNormalized = (pitch - 200) / 600; // Normalize pitch 200-800 Hz
          const hue = pitchNormalized * 240; // Map to blue-purple range
          
          newParticles.push({
            x: Math.random() * canvas.width,
            y: canvas.height / 2 + (Math.random() - 0.5) * 100,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            color: `hsl(${hue}, 80%, 60%)`,
            size: Math.random() * 8 + 4,
            life: 1.0,
          });
        }

        setParticles(prev => [...prev, ...newParticles].slice(-50)); // Keep last 50 particles
      }

      // Update and draw particles
      setParticles(prev => {
        const updated = prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          life: particle.life - 0.02,
        })).filter(particle => particle.life > 0);

        // Draw particles
        updated.forEach(particle => {
          ctx.globalAlpha = particle.life;
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.globalAlpha = 1;
        return updated;
      });

      // Draw waveform
      if (isRecording) {
        const time = Date.now() * 0.001;
        const frequency = (pitch - 200) / 600; // Normalize frequency
        
        ctx.strokeStyle = `hsl(${195 + frequency * 60}, 100%, 50%)`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        for (let x = 0; x < canvas.width; x += 2) {
          const y = canvas.height / 2 + Math.sin(time * 5 + x * 0.01) * 30 * frequency;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRecording, pitch]);

  return (
    <Card className="audio-visualizer glassmorphism mb-6 overflow-hidden">
      <div className="relative w-full h-full">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ width: '100%', height: '100%' }}
        />
        {!isRecording && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="synesthetic-wave w-32 h-32 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="w-16 h-16 bg-[#F3F6F6]/20 rounded-full animate-pulse"></div>
              </div>
              <p className="text-[#718F94] mono text-sm">
                Waiting for audio input...
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
