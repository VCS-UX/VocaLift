import { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Volume2, Activity } from 'lucide-react';
import { useAudioAnalysis } from '@/hooks/use-audio-analysis';
import { cn } from '@/lib/utils';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface LiveVocalAnalysisProps {
  isActive: boolean;
  exerciseData?: any;
  lessonId?: number;
  onAnalysisData?: (data: any) => void;
  className?: string;
}

export default function LiveVocalAnalysis({ 
  isActive, 
  exerciseData, 
  lessonId,
  onAnalysisData,
  className 
}: LiveVocalAnalysisProps) {
  const { audioData, isAnalyzing, error, startAnalysis, stopAnalysis } = useAudioAnalysis();
  const [localAnalysisActive, setLocalAnalysisActive] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [sessionData, setSessionData] = useState<any[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const { toast } = useToast();

  const saveSessionMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/sessions', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Practice session saved",
        description: "Your vocal analysis data has been recorded",
      });
    },
    onError: () => {
      toast({
        title: "Failed to save session",
        description: "Your practice data could not be saved",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (isActive && !localAnalysisActive) {
      startAnalysis();
      setLocalAnalysisActive(true);
      setSessionStartTime(new Date());
      setSessionData([]);
    } else if (!isActive && localAnalysisActive) {
      stopAnalysis();
      setLocalAnalysisActive(false);
      
      // Save session data when stopping
      if (sessionStartTime && sessionData.length > 0) {
        const duration = Math.round((new Date().getTime() - sessionStartTime.getTime()) / 1000);
        const avgPitch = sessionData.reduce((sum, d) => sum + (d.pitch || 0), 0) / sessionData.length;
        const avgStability = sessionData.reduce((sum, d) => sum + (d.stability || 0), 0) / sessionData.length;
        const avgAccuracy = sessionData.reduce((sum, d) => sum + (d.accuracy || 0), 0) / sessionData.length;
        
        // Get most common register
        const registerCounts = sessionData.reduce((acc, d) => {
          if (d.register) acc[d.register] = (acc[d.register] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        
        const register = Object.entries(registerCounts)
          .sort(([,a], [,b]) => b - a)[0]?.[0] || 'mixed';
        
        saveSessionMutation.mutate({
          userId: 1, // Would come from auth context in real app
          lessonId: lessonId,
          duration,
          avgPitch: Math.round(avgPitch),
          pitchStability: avgStability,
          accuracyScore: avgAccuracy,
          register,
          intensityLevel: 'medium',
        });
      }
    }
  }, [isActive, localAnalysisActive, startAnalysis, stopAnalysis, sessionStartTime, sessionData, lessonId, saveSessionMutation]);

  useEffect(() => {
    if (audioData && onAnalysisData) {
      onAnalysisData(audioData);
    }
    
    // Collect session data
    if (audioData && localAnalysisActive) {
      const register = audioData.pitch < 330 ? 'chest' : 
                      audioData.pitch < 440 ? 'mixed' : 
                      audioData.pitch < 700 ? 'head' : 'whistle';
      
      setSessionData(prev => [...prev, {
        pitch: audioData.pitch,
        stability: audioData.stability,
        accuracy: audioData.stability, // Using stability as a proxy for accuracy
        register,
        timestamp: new Date(),
      }]);
    }
  }, [audioData, onAnalysisData, localAnalysisActive]);

  // Real-time visualization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !audioData) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (audioData && audioData.pitch > 0) {
        // Draw pitch line
        const pitchY = canvas.height - (audioData.pitch / 1000) * canvas.height;
        
        // Draw target range if exercise data exists
        if (exerciseData?.targetPitch) {
          const targetMin = exerciseData.targetPitch - 20;
          const targetMax = exerciseData.targetPitch + 20;
          const minY = canvas.height - (targetMin / 1000) * canvas.height;
          const maxY = canvas.height - (targetMax / 1000) * canvas.height;
          
          ctx.fillStyle = 'rgba(139, 249, 245, 0.1)';
          ctx.fillRect(0, maxY, canvas.width, minY - maxY);
          
          ctx.strokeStyle = 'rgba(139, 249, 245, 0.3)';
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(0, minY);
          ctx.lineTo(canvas.width, minY);
          ctx.moveTo(0, maxY);
          ctx.lineTo(canvas.width, maxY);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Draw current pitch
        const isInRange = exerciseData?.targetPitch && 
          Math.abs(audioData.pitch - exerciseData.targetPitch) < 20;
        
        ctx.strokeStyle = isInRange ? '#8BF9F5' : '#EF476F';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, pitchY);
        
        // Draw smooth waveform based on pitch stability
        for (let x = 0; x < canvas.width; x += 5) {
          const wobble = Math.sin(x * 0.05 + Date.now() * 0.001) * 
            (1 - audioData.stability) * 10;
          ctx.lineTo(x, pitchY + wobble);
        }
        
        ctx.stroke();

        // Draw stability indicator
        const stabilitySize = audioData.stability * 20 + 5;
        ctx.fillStyle = audioData.stability > 0.8 ? '#8BF9F5' : '#FFA266';
        ctx.beginPath();
        ctx.arc(canvas.width - 30, pitchY, stabilitySize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw volume meter
      if (audioData && canvas.width > 0 && canvas.height > 0) {
        const volumeWidth = Math.max(0, Math.min(audioData.volume * canvas.width * 0.8, canvas.width));
        if (volumeWidth > 0) {
          const gradient = ctx.createLinearGradient(0, 0, volumeWidth, 0);
          gradient.addColorStop(0, '#718F94');
          gradient.addColorStop(0.5, '#8BF9F5');
          gradient.addColorStop(1, audioData.volume > 0.8 ? '#EF476F' : '#8BF9F5');
          
          ctx.fillStyle = gradient;
          ctx.fillRect(0, canvas.height - 10, volumeWidth, 8);
        }
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioData, exerciseData]);

  const toggleAnalysis = () => {
    if (isAnalyzing) {
      stopAnalysis();
    } else {
      startAnalysis();
    }
  };

  const getPitchName = (frequency: number) => {
    if (!frequency || frequency < 50) return '--';
    
    const A4 = 440;
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const semitones = 12 * Math.log2(frequency / A4);
    const noteIndex = Math.round(semitones + 9) % 12;
    const octave = Math.floor((semitones + 9) / 12) + 4;
    
    return `${notes[noteIndex]}${octave}`;
  };

  return (
    <Card className={cn("glassmorphism p-4", className)}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#8BF9F5]" />
            <h3 className="font-semibold">Live Vocal Analysis</h3>
          </div>
          <Button
            size="sm"
            variant={isAnalyzing ? "destructive" : "default"}
            onClick={toggleAnalysis}
            className={cn(
              "transition-all",
              isAnalyzing && "bg-[#EF476F] hover:bg-[#EF476F]/90"
            )}
          >
            {isAnalyzing ? (
              <>
                <MicOff className="w-4 h-4 mr-2" />
                Stop
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 mr-2" />
                Start
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="text-sm text-[#EF476F] bg-[#EF476F]/10 p-2 rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="space-y-1">
            <p className="text-xs text-[#718F94]">Pitch</p>
            <p className="text-lg font-bold text-[#8BF9F5]">
              {audioData?.pitch ? `${Math.round(audioData.pitch)}Hz` : '--'}
            </p>
            <Badge variant="outline" className="text-xs">
              {audioData?.pitch ? getPitchName(audioData.pitch) : '--'}
            </Badge>
          </div>
          
          <div className="space-y-1">
            <p className="text-xs text-[#718F94]">Stability</p>
            <p className="text-lg font-bold" style={{
              color: audioData?.stability > 0.8 ? '#8BF9F5' : 
                     audioData?.stability > 0.5 ? '#FFA266' : '#EF476F'
            }}>
              {audioData?.stability ? `${Math.round(audioData.stability * 100)}%` : '--'}
            </p>
          </div>
          
          <div className="space-y-1">
            <p className="text-xs text-[#718F94]">Volume</p>
            <div className="flex items-center justify-center gap-1">
              <Volume2 className="w-4 h-4" />
              <p className="text-lg font-bold">
                {audioData?.volume ? Math.round(audioData.volume * 100) : 0}
              </p>
            </div>
          </div>
        </div>

        <div className="relative h-32 bg-[#3A3A3A]/50 rounded-lg overflow-hidden">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
          />
          {exerciseData?.targetPitch && (
            <div className="absolute top-2 left-2 text-xs text-[#718F94]">
              Target: {exerciseData.targetPitch}Hz ({getPitchName(exerciseData.targetPitch)})
            </div>
          )}
        </div>

        {audioData && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#718F94]">Brightness:</span>
              <span className="font-medium">{Math.round(audioData.brightness * 100)}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#718F94]">Resonance:</span>
              <span className="font-medium">{audioData.resonanceLocation || 'N/A'}</span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}