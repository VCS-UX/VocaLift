import { useState, useEffect, useRef } from "react";
import { Play, Pause, Mic, MicOff, BarChart3, TrendingUp, Award, Users, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAudioAnalysis } from "@/hooks/use-audio-analysis";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { VocalAnatomy } from "@/components/vocal-anatomy";
import type { User, FloorProgress, Achievement } from "@shared/schema";

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Audio analysis hook
  const { 
    audioData, 
    isAnalyzing, 
    startAnalysis, 
    stopAnalysis, 
    error: audioError 
  } = useAudioAnalysis();

  // Queries for live data
  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', 1],
  });

  const { data: floors } = useQuery<FloorProgress[]>({
    queryKey: ['/api/floors', 1],
  });

  const { data: courses } = useQuery({
    queryKey: ['/api/courses'],
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['/api/leaderboard'],
  });

  const { data: achievements } = useQuery<Achievement[]>({
    queryKey: ['/api/achievements', 1],
  });

  // Mutations for interactive features
  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      return apiRequest('POST', '/api/sessions', sessionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user', 1] });
      toast({
        title: "Session Saved!",
        description: "Your practice session has been recorded.",
      });
    },
  });

  const updateFloorProgressMutation = useMutation({
    mutationFn: async ({ floor, progress }: { floor: number; progress: number }) => {
      return apiRequest('PATCH', `/api/floors/${floor}/progress`, { progress });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/floors', 1] });
    },
  });

  // Audio recording handler
  const handleRecordingToggle = async () => {
    if (!isRecording) {
      try {
        await startAnalysis();
        setIsRecording(true);
        toast({
          title: "Recording Started",
          description: "Voice analysis is now active.",
        });
      } catch (error) {
        toast({
          title: "Microphone Error",
          description: "Please allow microphone access to use voice analysis.",
          variant: "destructive",
        });
      }
    } else {
      stopAnalysis();
      setIsRecording(false);
      
      // Save session data if we have audio analysis
      if (audioData) {
        createSessionMutation.mutate({
          userId: 1,
          pitch: audioData.pitch,
          register: audioData.register,
          stability: audioData.stability,
          intensity: audioData.intensity,
          duration: 30, // Approximate duration
        });
      }
    }
  };

  // Navigation handlers
  const handleCoursesClick = () => {
    setLocation('/courses');
  };

  const handleAnalyticsClick = () => {
    setLocation('/analytics');
  };

  const handleShareAchievement = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'VocaLift Achievement',
          text: 'I just completed Floor 2 on VocaLift! 🎤',
          url: window.location.href,
        });
      } catch (err) {
        // Fallback to clipboard
        await navigator.clipboard.writeText('I just completed Floor 2 on VocaLift! 🎤');
        toast({
          title: "Copied to Clipboard",
          description: "Achievement text copied to clipboard.",
        });
      }
    } else {
      // Fallback to clipboard
      await navigator.clipboard.writeText('I just completed Floor 2 on VocaLift! 🎤');
      toast({
        title: "Copied to Clipboard",
        description: "Achievement text copied to clipboard.",
      });
    }
  };

  // Floor progress handler
  const handleFloorClick = (floor: number) => {
    if (floors?.find(f => f.floor === floor)?.unlocked) {
      setLocation(`/floor/${floor}`);
    }
  };

  // Real-time audio data
  const currentPitch = audioData?.pitch || 0;
  const currentRegister = audioData?.register || 'Mixed';
  const pitchStability = audioData?.stability || 0;
  const intensityLevel = audioData?.intensity || 'Low';

  // Canvas animation for color visualization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isRecording || !audioData) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      color: string;
    }> = [];

    const createParticles = () => {
      const particleCount = Math.floor(audioData.stability / 20) + 3;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          size: Math.random() * 8 + 2,
          alpha: Math.random() * 0.5 + 0.3,
          color: audioData.colorHex || '#3b82f6',
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Create gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width / 2
      );
      gradient.addColorStop(0, audioData.colorHex + '20');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.alpha -= 0.01;

        if (particle.alpha <= 0 || particle.x < 0 || particle.x > canvas.width || 
            particle.y < 0 || particle.y > canvas.height) {
          particles.splice(index, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = particle.alpha;
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Add new particles occasionally
      if (Math.random() < 0.3) {
        createParticles();
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isRecording, audioData]);

  const floorNames = ['Vocal Fry', 'Chest Voice', 'Mixed Voice', 'Head Voice', 'Whistle'];
  const currentFloor = user?.currentFloor || 3;
  const latestAchievement = achievements?.[0];

  return (
    <div className="mobile-container space-y-6">
      {/* Welcome Section */}
      <div className="ios-card p-6 text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 rounded-full gradient-secondary flex items-center justify-center shadow-lg">
            <Mic className="w-8 h-8 text-[#F3F6F6]" />
          </div>
        </div>
        <h1 className="sf-pro-display ios-title text-gradient mb-2">
          Welcome back, {user?.username || 'Vocalist'}!
        </h1>
        <p className="ios-body text-[#718F94] mb-6">
          Ready to elevate your voice? You're currently on Floor {currentFloor} - {floorNames[currentFloor - 1]}
        </p>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="ios-glass-dark p-4 rounded-xl">
            <div className="text-2xl font-bold text-[#8BF9F5]">{user?.totalScore || 0}</div>
            <div className="text-sm text-[#718F94]">Total Score</div>
          </div>
          <div className="ios-glass-dark p-4 rounded-xl">
            <div className="text-2xl font-bold text-[#FFA266]">{user?.currentFloor || 3}</div>
            <div className="text-sm text-[#718F94]">Current Floor</div>
          </div>
          <div className="ios-glass-dark p-4 rounded-xl">
            <div className="text-2xl font-bold text-[#EF476F]">{Math.floor((user?.practiceTimeMinutes || 0) / 60)}h</div>
            <div className="text-sm text-[#718F94]">Practice Time</div>
          </div>
        </div>
      </div>

      {/* Vocal Visualizer */}
      <div className="ios-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="sf-pro-display ios-subtitle text-[#F3F6F6]">Voice Analysis</h2>
          {isRecording && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[#EF476F] rounded-full animate-pulse" />
              <span className="text-[#EF476F] text-sm font-medium">Recording</span>
            </div>
          )}
        </div>
        
        {/* Simplified Visualizer Area */}
        <div className="mb-6">
          <div 
            className="vocal-visualizer h-32 mb-4 flex items-center justify-center relative overflow-hidden cursor-pointer rounded-xl border-2 border-dashed border-[#718F94] border-opacity-30 hover:border-opacity-50 transition-all"
            onClick={handleRecordingToggle}
          >
            {isRecording ? (
              <div className="w-full h-full relative gradient-mesh">
                {/* Simplified waveform */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex space-x-1">
                    {Array.from({ length: 12 }, (_, i) => (
                      <div
                        key={i}
                        className="w-2 rounded-full transition-all duration-300"
                        style={{
                          height: `${(audioData?.stability || 0) * 0.8 + 20}px`,
                          backgroundColor: audioData?.colorHex || '#8BF9F5',
                          opacity: 0.8,
                          animationDelay: `${i * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
                
                {/* Center microphone icon */}
                <div className="absolute top-2 right-2">
                  <Mic className="w-4 h-4 text-[#8BF9F5]" />
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-[#718F94] bg-opacity-20 flex items-center justify-center mb-2 mx-auto">
                  <MicOff className="w-6 h-6 text-[#718F94]" />
                </div>
                <p className="text-[#718F94] text-sm">Tap to start voice analysis</p>
              </div>
            )}
          </div>

          {/* Recording Control */}
          <div className="flex justify-center">
            <Button
              onClick={handleRecordingToggle}
              className={`ios-button w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isRecording 
                  ? 'bg-[#EF476F] hover:bg-[#EF476F]/80 scale-105' 
                  : 'ios-button-primary hover:scale-105'
              }`}
            >
              {isRecording ? (
                <Pause className="w-6 h-6 text-[#F3F6F6]" />
              ) : (
                <Play className="w-6 h-6 text-[#F3F6F6] ml-0.5" />
              )}
            </Button>
          </div>
        </div>

        {/* Compact Voice Metrics */}
        {isRecording && audioData && (
          <div className="ios-bounce space-y-4">
            {/* Essential Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="ios-glass-dark p-3 rounded-lg text-center">
                <div className="text-lg font-bold text-[#F3F6F6]">{Math.round(currentPitch)}Hz</div>
                <div className="text-xs text-[#718F94]">Pitch</div>
              </div>
              <div className="ios-glass-dark p-3 rounded-lg text-center">
                <div className="text-lg font-bold text-[#F3F6F6]">{currentRegister}</div>
                <div className="text-xs text-[#718F94]">Register</div>
              </div>
              <div className="ios-glass-dark p-3 rounded-lg text-center">
                <div className="text-lg font-bold text-[#F3F6F6]">{Math.round(pitchStability)}%</div>
                <div className="text-xs text-[#718F94]">Stability</div>
              </div>
            </div>

            {/* Live Anatomical Map */}
            <div className="ios-glass-dark p-4 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="sf-pro-display font-semibold text-[#F3F6F6] text-sm">Live Resonance Map</h3>
                <Button
                  onClick={() => setLocation('/vocal-anatomy')}
                  className="ios-button ios-button-secondary text-xs py-1 px-3"
                >
                  Full Guide
                </Button>
              </div>
              <VocalAnatomy 
                currentRegister={audioData.register}
                pitch={audioData.pitch}
                isActive={isRecording}
              />
            </div>

            {/* Visual Feedback */}
            <div className="ios-glass-dark p-4 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="sf-pro-display font-semibold text-[#F3F6F6] text-sm">Vocal Resonance</h3>
                <div 
                  className="w-6 h-6 rounded-full border border-[#F3F6F6]/20"
                  style={{ backgroundColor: audioData.colorHex }}
                />
              </div>
              
              <div className="flex items-center space-x-3 mb-3">
                <div className="flex-1">
                  <div className="text-[#F3F6F6] font-medium text-sm">{audioData.register} Voice</div>
                  <div className="text-xs text-[#718F94]">
                    {audioData.resonanceLocation} • Floor {audioData.elevatorFloor}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[#F3F6F6] font-medium text-sm">{audioData.vocalWeight}lbs</div>
                  <div className="text-xs text-[#718F94]">Weight</div>
                </div>
              </div>
              
              {/* Stability Bar */}
              <div className="relative h-2 bg-[#3A3A3A] rounded-full overflow-hidden">
                <div 
                  className="h-full transition-all duration-500 rounded-full"
                  style={{ 
                    background: `linear-gradient(90deg, ${audioData.colorHex}60, ${audioData.colorHex})`,
                    width: `${Math.min(100, audioData.stability)}%`
                  }}
                />
              </div>
              
              {/* Transition Quality */}
              <div className="flex justify-center mt-3">
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  audioData.transitionQuality === 'smooth' ? 'bg-[#8BF9F5]/20 text-[#8BF9F5]' :
                  audioData.transitionQuality === 'strained' ? 'bg-[#EF476F]/20 text-[#EF476F]' :
                  'bg-[#EF476F]/20 text-[#EF476F]'
                }`}>
                  {audioData.transitionQuality}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floor Progress */}
      <div className="ios-card p-6">
        <h2 className="sf-pro-display ios-subtitle text-[#F3F6F6] mb-4">Elevator Progress</h2>
        <div className="space-y-3">
          {floors?.slice(0, 5).map((floor, index) => (
            <div 
              key={floor.id} 
              className={`flex items-center space-x-4 p-3 rounded-lg transition-all cursor-pointer ${
                floor.unlocked 
                  ? 'hover:bg-[#F3F6F6]/5 active:scale-95' 
                  : 'opacity-50 cursor-not-allowed'
              }`}
              onClick={() => floor.unlocked && handleFloorClick(floor.floor)}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                floor.unlocked 
                  ? 'bg-gradient-to-br from-[#8BF9F5] to-[#EF476F]' 
                  : 'bg-[#3A3A3A]'
              }`}>
                <span className="text-[#F3F6F6] font-bold">{floor.floor}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[#F3F6F6] font-medium">{floorNames[floor.floor - 1]}</span>
                  <span className="text-sm text-[#718F94]">
                    {floor.exercisesCompleted}/{floor.totalExercises}
                  </span>
                </div>
                <div className="ios-progress">
                  <div 
                    className="ios-progress-fill" 
                    style={{ width: `${(floor.exercisesCompleted / floor.totalExercises) * 100}%` }}
                  />
                </div>
                {floor.floor === currentFloor && (
                  <div className="text-xs text-[#8BF9F5] mt-1">Current Floor</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mobile-grid">
        <div className="ios-card p-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#8BF9F5] to-[#EF476F] flex items-center justify-center mb-4 mx-auto">
            <BookOpen className="w-6 h-6 text-[#F3F6F6]" />
          </div>
          <h3 className="sf-pro-display font-semibold text-[#F3F6F6] mb-2">Courses</h3>
          <p className="text-sm text-[#718F94] mb-4">
            {courses?.length || 0} courses available
          </p>
          <Button 
            className="ios-button ios-button-secondary w-full"
            onClick={handleCoursesClick}
          >
            Browse Courses
          </Button>
        </div>

        <div className="ios-card p-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#EF476F] to-[#8BF9F5] flex items-center justify-center mb-4 mx-auto">
            <BarChart3 className="w-6 h-6 text-[#F3F6F6]" />
          </div>
          <h3 className="sf-pro-display font-semibold text-[#F3F6F6] mb-2">Analytics</h3>
          <p className="text-sm text-[#718F94] mb-4">
            {Math.floor((user?.practiceTimeMinutes || 0) / 60)}h practiced
          </p>
          <Button 
            className="ios-button ios-button-secondary w-full"
            onClick={handleAnalyticsClick}
          >
            View Stats
          </Button>
        </div>
      </div>

      {/* Recent Achievement */}
      {latestAchievement ? (
        <div className="ios-card p-6">
          <h2 className="sf-pro-display ios-subtitle text-[#F3F6F6] mb-4">Latest Achievement</h2>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#8BF9F5] to-[#EF476F] flex items-center justify-center">
              <Award className="w-8 h-8 text-[#F3F6F6]" />
            </div>
            <div className="flex-1">
              <h3 className="text-[#F3F6F6] font-semibold mb-1">{latestAchievement.title}</h3>
              <p className="text-sm text-[#718F94]">{latestAchievement.description}</p>
              <p className="text-xs text-[#8BF9F5] mt-1">
                {new Date(latestAchievement.unlockedAt).toLocaleDateString()}
              </p>
            </div>
            <Button 
              className="ios-button ios-button-secondary px-4 py-2"
              onClick={handleShareAchievement}
            >
              Share
            </Button>
          </div>
        </div>
      ) : (
        <div className="ios-card p-6">
          <h2 className="sf-pro-display ios-subtitle text-[#F3F6F6] mb-4">Your Journey</h2>
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#3A3A3A]/70 to-[#3A3A3A]/60 flex items-center justify-center mb-4 mx-auto">
              <TrendingUp className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-[#F3F6F6] font-semibold mb-2">Start Your Vocal Journey</h3>
            <p className="text-sm text-[#718F94] mb-4">
              Complete your first exercise to earn your first achievement
            </p>
            <Button 
              className="ios-button ios-button-primary px-6 py-2"
              onClick={() => setLocation('/courses')}
            >
              Start Training
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
