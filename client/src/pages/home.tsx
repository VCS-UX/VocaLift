import { useState, useEffect, useRef } from "react";
import { Play, Pause, Mic, MicOff, BarChart3, TrendingUp, Award, Users, BookOpen, ChevronRight, Zap, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAudioAnalysis } from "@/hooks/use-audio-analysis";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { VocalAnatomy } from "@/components/vocal-anatomy";
import type { User, FloorProgress, Achievement } from "@shared/schema";

const floorNames = ['Vocal Fry', 'Chest Voice', 'Mixed Voice', 'Head Voice', 'Whistle'];
const floorColors = ['#FF4444', '#FF8B3D', '#FFD700', '#4ECDC4', '#A855F7'];

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    audioData,
    isAnalyzing,
    startAnalysis,
    stopAnalysis,
    error: audioError
  } = useAudioAnalysis();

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

      if (audioData) {
        createSessionMutation.mutate({
          userId: 1,
          pitch: audioData.pitch,
          register: audioData.register,
          stability: audioData.stability,
          intensity: audioData.intensity,
          duration: 30,
        });
      }
    }
  };

  const handleCoursesClick = () => setLocation('/courses');
  const handleAnalyticsClick = () => setLocation('/analytics');

  const handleShareAchievement = async () => {
    const text = 'I just completed Floor 2 on VocaLift! 🎤';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'VocaLift Achievement', text, url: window.location.href });
      } catch {
        await navigator.clipboard.writeText(text);
        toast({ title: "Copied to Clipboard", description: "Achievement text copied to clipboard." });
      }
    } else {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied to Clipboard", description: "Achievement text copied to clipboard." });
    }
  };

  const handleFloorClick = (floor: number) => {
    if (floors?.find(f => f.floor === floor)?.unlocked) {
      setLocation(`/floor/${floor}`);
    }
  };

  const currentPitch = audioData?.pitch || 0;
  const currentRegister = audioData?.register || 'Mixed';
  const pitchStability = audioData?.stability || 0;
  const intensityLevel = audioData?.intensity || 'Low';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isRecording || !audioData) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    let animationId: number;
    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; alpha: number; color: string;
    }> = [];

    const createParticles = () => {
      const count = Math.floor(audioData.stability / 20) + 3;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.6,
          y: rect.height / 2 + (Math.random() - 0.5) * rect.height * 0.6,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          size: Math.random() * 6 + 2,
          alpha: Math.random() * 0.6 + 0.2,
          color: audioData.colorHex || '#8BF9F5',
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);

      const gradient = ctx.createRadialGradient(
        rect.width / 2, rect.height / 2, 0,
        rect.width / 2, rect.height / 2, rect.width / 2
      );
      gradient.addColorStop(0, (audioData.colorHex || '#8BF9F5') + '30');
      gradient.addColorStop(0.5, (audioData.colorHex || '#8BF9F5') + '10');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, rect.width, rect.height);

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.008;

        if (p.alpha <= 0 || p.x < 0 || p.x > rect.width || p.y < 0 || p.y > rect.height) {
          particles.splice(i, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      if (Math.random() < 0.25) createParticles();
      animationId = requestAnimationFrame(animate);
    };

    animate();
    return () => { if (animationId) cancelAnimationFrame(animationId); };
  }, [isRecording, audioData]);

  const currentFloor = user?.currentFloor || 3;
  const latestAchievement = achievements?.[0];

  return (
    <main className="mobile-container space-y-5 pb-8 page-ambient" aria-label="VocaLift Home">
      <section className="relative overflow-hidden card-premium" aria-label="User summary">
        <div className="absolute inset-0 gradient-mesh" aria-hidden="true" />
        <div
          className="absolute top-[-60px] left-1/2 -translate-x-1/2 w-[280px] h-[280px] rounded-full animate-breathe"
          style={{ background: `radial-gradient(circle, ${floorColors[currentFloor - 1]}35 0%, transparent 65%)` }}
          aria-hidden="true"
        />

        <div className="relative z-10 px-6 pt-8 pb-6">
          <h1 className="title-xl text-gradient mb-1">
            Welcome back, {user?.username || 'Vocalist'}
          </h1>
          <p className="body-md" style={{ color: '#9CA3AF' }}>
            Floor {currentFloor} · {floorNames[currentFloor - 1]}
          </p>

          <div className="flex gap-3 mt-5" role="list" aria-label="User statistics">
            {[
              { value: user?.totalScore || 0, label: 'Score', color: '#8BF9F5' },
              { value: `F${user?.currentFloor || 3}`, label: 'Floor', color: floorColors[(user?.currentFloor || 3) - 1] },
              { value: `${Math.floor((user?.practiceTimeMinutes || 0) / 60)}h`, label: 'Practice', color: '#A855F7' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex-1 stat-card text-center"
                role="listitem"
                aria-label={`${stat.label}: ${stat.value}`}
              >
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, borderRadius: '0 3px 3px 0', background: stat.color }} />
                <div className="text-lg font-bold mono" style={{ color: stat.color }}>{stat.value}</div>
                <div className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden card-premium" style={{ border: '1px solid rgba(255,255,255,0.1)' }} aria-label="Voice analysis">
        <div className="relative w-full" style={{ minHeight: isRecording ? '280px' : '220px' }}>
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ display: isRecording ? 'block' : 'none' }}
            aria-hidden="true"
          />

          {!isRecording && (
            <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <div className="absolute inset-0 gradient-mesh opacity-60" />
              <div className="absolute w-[200px] h-[200px] rounded-full" style={{
                background: 'radial-gradient(circle, rgba(139, 249, 245, 0.1) 0%, transparent 70%)',
              }} />
            </div>
          )}

          <div className="relative z-10 flex flex-col items-center justify-center h-full" style={{ minHeight: isRecording ? '280px' : '220px' }}>
            <div className="flex items-center justify-between w-full px-6 pt-5 mb-auto">
              <h2 className="title-md" style={{ color: 'var(--brand-text)' }}>Voice Analysis</h2>
              {isRecording && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(239, 71, 111, 0.15)', border: '1px solid rgba(239, 71, 111, 0.2)' }} aria-live="polite">
                  <span className="w-2 h-2 rounded-full bg-[#EF476F] animate-pulse" aria-hidden="true" />
                  <span className="text-[#EF476F] text-xs font-semibold">LIVE</span>
                </div>
              )}
            </div>

            <div className="relative my-6">
              <span
                className="absolute inset-[-16px] rounded-full animate-idle-ring"
                style={{ border: '2px solid rgba(139, 249, 245, 0.15)' }}
                aria-hidden="true"
              />
              <span
                className="absolute inset-[-28px] rounded-full animate-idle-ring"
                style={{ border: '1.5px solid rgba(139, 249, 245, 0.08)', animationDelay: '1s' }}
                aria-hidden="true"
              />
              {isRecording && (
                <>
                  <span className="absolute inset-0 rounded-full animate-pulse-ring" style={{ border: `2px solid ${audioData?.colorHex || '#8BF9F5'}40` }} aria-hidden="true" />
                  <span className="absolute -inset-4 rounded-full animate-pulse-ring" style={{ border: `2px solid ${audioData?.colorHex || '#8BF9F5'}20`, animationDelay: '0.5s' }} aria-hidden="true" />
                </>
              )}
              <button
                onClick={handleRecordingToggle}
                aria-label={isRecording ? "Stop recording" : "Start voice recording"}
                className="relative w-[80px] h-[80px] rounded-full flex items-center justify-center transition-all duration-300 active:scale-90"
                style={{
                  background: isRecording
                    ? `radial-gradient(circle, ${audioData?.colorHex || '#8BF9F5'}30 0%, transparent 70%), linear-gradient(135deg, #EF476F, #EF476F)`
                    : 'linear-gradient(135deg, #8BF9F5, #A855F7)',
                  boxShadow: isRecording
                    ? `0 0 50px ${audioData?.colorHex || '#8BF9F5'}40, 0 0 100px ${audioData?.colorHex || '#8BF9F5'}15`
                    : '0 8px 40px rgba(139,249,245,0.35), 0 0 80px rgba(139,249,245,0.1)',
                }}
              >
                <div className="absolute inset-0 rounded-full" style={{
                  background: 'linear-gradient(to bottom, rgba(255,255,255,0.2), transparent 60%)',
                }} aria-hidden="true" />
                {isRecording ? (
                  <Pause className="w-8 h-8 text-white relative z-10" />
                ) : (
                  <Mic className="w-8 h-8 text-[#0A0A0F] relative z-10" />
                )}
              </button>
            </div>

            {!isRecording && (
              <p className="text-sm mb-4" style={{ color: '#9CA3AF' }}>Tap to start voice analysis</p>
            )}

            {isRecording && audioData && (
              <div className="flex gap-3 px-6 pb-4 w-full justify-center" role="status" aria-label="Live voice metrics">
                {[
                  { value: `${Math.round(currentPitch)}Hz`, label: 'Pitch' },
                  { value: currentRegister, label: 'Register' },
                  { value: `${Math.round(pitchStability)}%`, label: 'Stability' },
                ].map((m) => (
                  <div key={m.label} className="glass-subtle px-4 py-3 text-center min-w-[90px]">
                    <div className="text-sm font-bold" style={{ color: 'var(--brand-text)' }}>{m.value}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: '#9CA3AF' }}>{m.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <section className="px-6 pb-6" aria-label="Resonance map">
          <div className="section-divider mb-5" />
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139, 249, 245, 0.12)', border: '1px solid rgba(139, 249, 245, 0.15)' }}>
                <Zap className="w-4 h-4 text-[#8BF9F5]" />
              </div>
              <h3 className="title-md text-sm" style={{ color: 'var(--brand-text)' }}>
                {isRecording ? 'Live Resonance Map' : 'Vocal Resonance Map'}
              </h3>
            </div>
            {isRecording && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: 'rgba(239, 71, 111, 0.12)', border: '1px solid rgba(239, 71, 111, 0.15)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-[#EF476F] animate-pulse" aria-hidden="true" />
                <span className="text-[10px] font-semibold" style={{ color: '#EF476F' }}>LIVE</span>
              </div>
            )}
          </div>
          <VocalAnatomy
            currentRegister={isRecording && audioData ? audioData.register : 'Chest'}
            pitch={isRecording && audioData ? audioData.pitch : 0}
            isActive={isRecording}
          />
        </section>

        {isRecording && audioData && (
          <div className="px-6 pb-6 space-y-4 animate-slide-up">
            <div className="section-divider mb-4" />
            <div className="glass-subtle p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="title-md text-sm" style={{ color: 'var(--brand-text)' }}>Vocal Resonance</h3>
                <div
                  className="w-5 h-5 rounded-full"
                  style={{ backgroundColor: audioData.colorHex, boxShadow: `0 0 16px ${audioData.colorHex}60` }}
                  aria-hidden="true"
                />
              </div>

              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1">
                  <div className="body-md font-medium" style={{ color: 'var(--brand-text)' }}>{audioData.register} Voice</div>
                  <div className="text-xs" style={{ color: '#9CA3AF' }}>{audioData.resonanceLocation} · Floor {audioData.elevatorFloor}</div>
                </div>
                <div className="text-right">
                  <div className="body-md font-medium" style={{ color: 'var(--brand-text)' }}>{audioData.vocalWeight}lbs</div>
                  <div className="text-xs" style={{ color: '#9CA3AF' }}>Weight</div>
                </div>
              </div>

              <div className="relative h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-3)' }} role="progressbar" aria-valuenow={Math.round(audioData.stability)} aria-valuemin={0} aria-valuemax={100} aria-label="Pitch stability">
                <div
                  className="h-full transition-all duration-500 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${audioData.colorHex}60, ${audioData.colorHex})`,
                    width: `${Math.min(100, audioData.stability)}%`,
                    boxShadow: `0 0 8px ${audioData.colorHex}40`,
                  }}
                />
              </div>

              <div className="flex justify-center mt-3">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  audioData.transitionQuality === 'smooth'
                    ? 'text-[#8BF9F5]'
                    : 'text-[#EF476F]'
                }`} style={{
                  background: audioData.transitionQuality === 'smooth'
                    ? 'rgba(139,249,245,0.12)'
                    : 'rgba(239,71,111,0.12)',
                  border: audioData.transitionQuality === 'smooth'
                    ? '1px solid rgba(139,249,245,0.15)'
                    : '1px solid rgba(239,71,111,0.15)',
                }}>
                  {audioData.transitionQuality}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="card-premium p-6" aria-label="Elevator progress">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(139,249,245,0.15), rgba(168,85,247,0.15))', border: '1px solid rgba(139,249,245,0.12)' }}>
            <TrendingUp className="w-4.5 h-4.5 text-[#8BF9F5]" />
          </div>
          <h2 className="title-md" style={{ color: 'var(--brand-text)' }}>Elevator Progress</h2>
        </div>
        <div className="relative">
          <div className="absolute left-[23px] top-4 bottom-4 w-[2px] rounded-full" style={{ background: 'linear-gradient(to bottom, #A855F7, #4ECDC4, #FFD700, #FF8B3D, #FF4444)' }} aria-hidden="true" />

          <div className="space-y-1" role="list" aria-label="Vocal register floors">
            {(floors?.slice(0, 5) || Array.from({ length: 5 }, (_, i) => ({
              id: i + 1, floor: i + 1, unlocked: i < currentFloor,
              exercisesCompleted: 0, totalExercises: 10,
            }))).map((floor) => {
              const color = floorColors[floor.floor - 1];
              const isCurrent = floor.floor === currentFloor;
              const progress = floor.totalExercises > 0
                ? (floor.exercisesCompleted / floor.totalExercises) * 100 : 0;

              return (
                <div
                  key={floor.id}
                  role="listitem"
                  aria-label={`Floor ${floor.floor}: ${floorNames[floor.floor - 1]}, ${floor.exercisesCompleted} of ${floor.totalExercises} exercises completed${isCurrent ? ', current floor' : ''}${!floor.unlocked ? ', locked' : ''}`}
                  className={`relative flex items-center gap-4 p-3 rounded-2xl transition-all duration-300 ${
                    floor.unlocked ? 'cursor-pointer hover:bg-white/[0.04] active:scale-[0.98]' : 'cursor-not-allowed'
                  }`}
                  style={{
                    opacity: floor.unlocked ? 1 : 0.5,
                  }}
                  onClick={() => floor.unlocked && handleFloorClick(floor.floor)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); floor.unlocked && handleFloorClick(floor.floor); } }}
                  tabIndex={floor.unlocked ? 0 : -1}
                >
                  <div
                    className="relative w-[46px] h-[46px] rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300"
                    style={{
                      background: floor.unlocked
                        ? `linear-gradient(135deg, ${color}30, ${color}50)`
                        : 'var(--surface-3)',
                      border: `1.5px solid ${floor.unlocked ? color + '40' : 'rgba(255,255,255,0.06)'}`,
                      boxShadow: isCurrent ? `0 0 30px ${color}30, 0 0 60px ${color}10` : 'none',
                    }}
                    aria-hidden="true"
                  >
                    <span className="font-bold text-sm" style={{ color: floor.unlocked ? color : '#9CA3AF' }}>
                      {floor.floor}
                    </span>
                    {isCurrent && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-breathe" style={{ background: color, boxShadow: `0 0 10px ${color}` }} aria-hidden="true" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="body-md font-medium" style={{ color: floor.unlocked ? 'var(--brand-text)' : '#9CA3AF' }}>
                        {floorNames[floor.floor - 1]}
                      </span>
                      <span className="text-xs mono" style={{ color: floor.unlocked ? color : '#9CA3AF' }}>
                        {floor.exercisesCompleted}/{floor.totalExercises}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }} role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label={`${floorNames[floor.floor - 1]} progress`}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${progress}%`,
                          background: `linear-gradient(90deg, ${color}80, ${color})`,
                          boxShadow: `0 0 8px ${color}30`,
                        }}
                      />
                    </div>
                    {isCurrent && (
                      <span className="text-[10px] font-semibold mt-1 inline-block" style={{ color }}>Current Floor</span>
                    )}
                  </div>

                  {floor.unlocked && (
                    <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: '#9CA3AF' }} aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3" aria-label="Quick actions">
        {[
          {
            icon: BookOpen,
            title: 'Courses',
            subtitle: `${(courses as any)?.length || 0} available`,
            color: '#8BF9F5',
            gradientFrom: 'rgba(139, 249, 245, 0.15)',
            action: handleCoursesClick,
          },
          {
            icon: BarChart3,
            title: 'Analytics',
            subtitle: `${Math.floor((user?.practiceTimeMinutes || 0) / 60)}h practiced`,
            color: '#A855F7',
            gradientFrom: 'rgba(168, 85, 247, 0.15)',
            action: handleAnalyticsClick,
          },
        ].map((item) => (
          <button
            key={item.title}
            onClick={item.action}
            aria-label={`Go to ${item.title}: ${item.subtitle}`}
            className="relative group overflow-hidden rounded-[20px] p-5 text-left transition-all duration-300 hover:-translate-y-1 active:scale-[0.97]"
            style={{
              background: 'var(--surface-1)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderTopColor: 'rgba(255,255,255,0.16)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            }}
          >
            <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-[20px]" style={{ background: `linear-gradient(90deg, ${item.color}, transparent)` }} aria-hidden="true" />
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110"
              style={{
                background: item.gradientFrom,
                border: `1px solid ${item.color}20`,
                boxShadow: `0 0 20px ${item.color}15`,
              }}
              aria-hidden="true"
            >
              <item.icon className="w-5 h-5" style={{ color: item.color }} />
            </div>
            <h3 className="body-md font-semibold" style={{ color: 'var(--brand-text)' }}>{item.title}</h3>
            <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>{item.subtitle}</p>
            <ChevronRight
              className="absolute top-5 right-4 w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: '#9CA3AF' }}
              aria-hidden="true"
            />
          </button>
        ))}
      </section>

      {latestAchievement ? (
        <section className="relative overflow-hidden card-glow" aria-label="Latest achievement">
          <div className="relative z-10" style={{ background: 'var(--surface-1)', borderRadius: '23px' }}>
            <div className="absolute inset-0 opacity-40 rounded-[23px] overflow-hidden" aria-hidden="true">
              <div className="absolute top-0 right-0 w-40 h-40 rounded-full" style={{ background: 'radial-gradient(circle, rgba(139,249,245,0.2) 0%, transparent 70%)' }} />
              <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)' }} />
            </div>

            <div className="relative z-10 p-6">
              <h2 className="title-md mb-4" style={{ color: 'var(--brand-text)' }}>Latest Achievement</h2>
              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 animate-float"
                  style={{
                    background: 'linear-gradient(135deg, #8BF9F520, #A855F720)',
                    border: '1px solid rgba(139,249,245,0.25)',
                    boxShadow: '0 0 30px rgba(139,249,245,0.15)',
                  }}
                  aria-hidden="true"
                >
                  <Award className="w-7 h-7 text-[#8BF9F5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="body-md font-semibold" style={{ color: 'var(--brand-text)' }}>{latestAchievement.title}</h3>
                  <p className="text-xs mt-0.5 line-clamp-1" style={{ color: '#9CA3AF' }}>{latestAchievement.description}</p>
                  <p className="text-[10px] font-medium mt-1" style={{ color: '#8BF9F5' }}>
                    {new Date(latestAchievement.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  className="btn-secondary px-4 py-2 h-auto text-sm"
                  onClick={handleShareAchievement}
                  aria-label={`Share achievement: ${latestAchievement.title}`}
                >
                  Share
                </Button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden card-glow" aria-label="Getting started">
          <div className="relative z-10" style={{ background: 'var(--surface-1)', borderRadius: '23px' }}>
            <div className="absolute inset-0 gradient-mesh opacity-50 rounded-[23px]" aria-hidden="true" />

            <div className="relative z-10 p-6 text-center">
              <h2 className="title-md mb-4" style={{ color: 'var(--brand-text)' }}>Your Journey</h2>
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'linear-gradient(135deg, rgba(139,249,245,0.12), rgba(168,85,247,0.12))', border: '1px solid rgba(139,249,245,0.15)' }}
                aria-hidden="true"
              >
                <TrendingUp className="w-7 h-7 text-[#8BF9F5]" />
              </div>
              <h3 className="body-md font-semibold mb-1" style={{ color: 'var(--brand-text)' }}>Start Your Vocal Journey</h3>
              <p className="text-sm mb-5" style={{ color: '#9CA3AF' }}>Complete your first exercise to earn your first achievement</p>
              <Button
                className="btn-primary px-8 py-2.5 h-auto"
                onClick={() => setLocation('/courses')}
                aria-label="Start vocal training courses"
              >
                Start Training
              </Button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
