import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import RangeChart from "@/components/analytics/range-chart";
import StabilityHeatmap from "@/components/analytics/stability-heatmap";
import { 
  TrendingUp, 
  Target, 
  Award, 
  Clock, 
  Trophy, 
  Flame,
  Activity,
  Music,
  ChevronRight,
  Star,
  Lock,
  Zap,
  BarChart3
} from "lucide-react";
import { format } from "date-fns";
import type { User, FloorProgress, UserProgress, Achievement } from "@shared/schema";

const FLOOR_COLORS = [
  "var(--floor-1)",
  "var(--floor-2)",
  "var(--floor-3)",
  "var(--floor-4)",
  "var(--floor-5)",
];

const FLOOR_NAMES = ["Vocal Fry", "Modal Voice", "Mixed Voice", "Head Voice", "Whistle Register"];

const TAB_ITEMS = [
  { key: "progress", label: "Progress", icon: Target },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "achievements", label: "Achievements", icon: Award },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("progress");
  const userId = 1;

  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', userId],
  });

  const { data: floorProgress = [] } = useQuery<FloorProgress[]>({
    queryKey: [`/api/users/${userId}/floor-progress`],
  });

  const { data: userProgress = [] } = useQuery<UserProgress[]>({
    queryKey: [`/api/users/${userId}/progress`],
  });

  const { data: achievements = [] } = useQuery<Achievement[]>({
    queryKey: [`/api/users/${userId}/achievements`],
  });

  const { data: streak } = useQuery({
    queryKey: [`/api/users/${userId}/streak`],
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/sessions', userId, 'stats'],
  });

  const { data: rangeData } = useQuery<{
    lowestNote: string;
    highestNote: string;
    octaveSpan: number;
    rangeHistory: Array<{ date: string; range: number }>;
  }>({
    queryKey: ['/api/analytics', userId, 'range'],
  });

  const { data: recentSessions = [] } = useQuery({
    queryKey: [`/api/sessions/${userId}/recent`],
  });

  const currentFloor = user?.currentFloor || 1;
  const currentFloorData = floorProgress.find(fp => fp.floor === currentFloor);
  const floorCompletionPercent = currentFloorData 
    ? Math.round((currentFloorData.exercisesCompleted / currentFloorData.totalExercises) * 100)
    : 0;

  const totalCount = achievements.length;

  return (
    <main className="min-h-screen pb-32 page-ambient">
      <div className="gradient-mesh fixed inset-0 pointer-events-none" />
      
      <div className="relative z-10 mobile-container py-8 space-y-8">
        <div className="animate-slide-up">
          <h1 className="title-xl text-gradient mb-2" style={{ filter: 'drop-shadow(0 0 20px rgba(139, 249, 245, 0.2))' }}>Dashboard</h1>
          <p className="body-md" style={{ color: 'var(--brand-text-secondary)' }}>
            Track your progress and analyze your performance
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <StatCard
            label="Current Floor"
            value={`Floor ${currentFloor}`}
            icon={<Music className="w-5 h-5" />}
            color="var(--brand-cyan)"
            sub={`${floorCompletionPercent}% complete`}
            progress={floorCompletionPercent}
          />
          <StatCard
            label="Practice Streak"
            value={`${(streak as any)?.currentStreak || 0} days`}
            icon={<Flame className="w-5 h-5" />}
            color="var(--brand-pink)"
            sub={`Best: ${(streak as any)?.longestStreak || 0} days`}
          />
          <StatCard
            label="Total Score"
            value={`${user?.totalScore || 0}`}
            icon={<Trophy className="w-5 h-5" />}
            color="var(--brand-orange)"
            sub={`Top ${Math.round((user?.totalScore || 0) / 20)}%`}
          />
          <StatCard
            label="Practice Time"
            value={`${Math.floor((user?.practiceTimeMinutes || 0) / 60)}h`}
            icon={<Clock className="w-5 h-5" />}
            color="var(--brand-cyan)"
            sub={`${user?.practiceTimeMinutes || 0} total min`}
          />
        </div>

        <div className="animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <div className="glass-subtle p-1 flex gap-1" role="tablist" aria-label="Dashboard sections">
            {TAB_ITEMS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tabpanel-${tab.key}`}
                  id={`tab-${tab.key}`}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-300"
                  style={{
                    background: isActive ? 'var(--surface-3)' : 'transparent',
                    color: isActive ? 'var(--brand-cyan)' : 'var(--brand-text-secondary)',
                    boxShadow: isActive ? '0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)' : 'none',
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          {activeTab === "progress" && (
            <div role="tabpanel" id="tabpanel-progress" aria-labelledby="tab-progress" className="space-y-6">
              <div
                className="rounded-2xl p-6"
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  backdropFilter: 'saturate(180%) blur(24px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderTopColor: 'rgba(255, 255, 255, 0.18)',
                  borderRadius: '22px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
                }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139, 249, 245, 0.12)', border: '1px solid rgba(139, 249, 245, 0.15)', boxShadow: '0 0 15px rgba(139, 249, 245, 0.1)' }}>
                    <Target className="w-5 h-5" style={{ color: 'var(--brand-cyan)', filter: 'drop-shadow(0 0 4px rgba(139, 249, 245, 0.5))' }} />
                  </div>
                  <div>
                    <h2 className="title-md" style={{ color: 'var(--brand-text)' }}>Elevator Progress</h2>
                    <p className="caption">Your journey through the vocal registers</p>
                  </div>
                </div>

                <div className="relative pl-8">
                  <div
                    className="absolute left-[15px] top-2 bottom-2 w-[2px] rounded-full"
                    style={{ background: 'linear-gradient(to bottom, var(--floor-5), var(--floor-4), var(--floor-3), var(--floor-2), var(--floor-1))' }}
                  />

                  <div className="space-y-4">
                    {[5, 4, 3, 2, 1].map((floor) => {
                      const floorData = floorProgress.find(fp => fp.floor === floor);
                      const isUnlocked = floorData?.unlocked || false;
                      const isCurrent = floor === currentFloor;
                      const progress = floorData
                        ? (floorData.exercisesCompleted / floorData.totalExercises) * 100
                        : 0;
                      const floorColor = FLOOR_COLORS[floor - 1];

                      return (
                        <div key={floor} className="relative">
                          <div
                            className="absolute -left-8 top-4 w-[30px] h-[30px] rounded-full flex items-center justify-center text-xs font-bold z-10 transition-all duration-300"
                            style={{
                              background: isCurrent ? floorColor : isUnlocked ? `${floorColor}33` : 'var(--surface-3)',
                              color: isCurrent ? 'var(--surface-0)' : isUnlocked ? floorColor : 'var(--brand-muted)',
                              boxShadow: isCurrent ? `0 0 20px ${floorColor}40, 0 0 40px ${floorColor}20` : 'none',
                              border: isUnlocked && !isCurrent ? `1px solid ${floorColor}50` : isCurrent ? 'none' : '1px solid rgba(255,255,255,0.06)',
                            }}
                          >
                            {floor}
                          </div>

                          <div
                            className="rounded-xl p-4 transition-all duration-300"
                            style={{
                              background: isCurrent
                                ? `linear-gradient(135deg, ${floorColor}10, ${floorColor}05)`
                                : isUnlocked
                                  ? 'var(--surface-2)'
                                  : 'var(--surface-1)',
                              border: isCurrent
                                ? `1px solid ${floorColor}40`
                                : '1px solid rgba(255,255,255,0.04)',
                              opacity: 1,
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold text-sm" style={{ color: isUnlocked ? 'var(--brand-text)' : 'var(--brand-muted)' }}>
                                  Floor {floor}: {FLOOR_NAMES[floor - 1]}
                                </h3>
                                {isUnlocked && floorData && (
                                  <p className="text-xs mt-0.5" style={{ color: 'var(--brand-text-secondary)' }}>
                                    {floorData.exercisesCompleted}/{floorData.totalExercises} exercises
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                {!isUnlocked && <Lock className="w-3.5 h-3.5" style={{ color: 'var(--brand-muted)' }} />}
                                {isUnlocked && (
                                  <span className="text-xs font-semibold mono" style={{ color: floorColor }}>
                                    {Math.round(progress)}%
                                  </span>
                                )}
                              </div>
                            </div>
                            {isUnlocked && (
                              <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                                <div
                                  className="h-full rounded-full transition-all duration-700"
                                  style={{
                                    width: `${progress}%`,
                                    background: `linear-gradient(90deg, ${floorColor}, ${floorColor}CC)`,
                                    boxShadow: `0 0 8px ${floorColor}40`,
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div
                className="rounded-2xl p-6"
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  backdropFilter: 'saturate(180%) blur(24px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderTopColor: 'rgba(255, 255, 255, 0.18)',
                  borderRadius: '22px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
                }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255, 162, 102, 0.12)', border: '1px solid rgba(255, 162, 102, 0.15)', boxShadow: '0 0 15px rgba(255, 162, 102, 0.1)' }}>
                    <Activity className="w-5 h-5" style={{ color: 'var(--brand-orange)', filter: 'drop-shadow(0 0 4px rgba(255, 162, 102, 0.5))' }} />
                  </div>
                  <h2 className="title-md" style={{ color: 'var(--brand-text)' }}>Recent Sessions</h2>
                </div>
                <ScrollArea className="h-[320px]">
                  <div className="space-y-2">
                    {(recentSessions as any[]).map((session: any, i: number) => (
                      <button
                        key={session.id}
                        className="w-full flex items-center justify-between p-3.5 rounded-xl transition-all duration-300 group cursor-pointer text-left"
                        style={{
                          background: 'var(--surface-2)',
                          border: '1px solid rgba(255,255,255,0.04)',
                        }}
                        aria-label={`Practice session: ${session.title || 'Practice Session'}, ${session.accuracyScore}% accuracy`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139, 249, 245, 0.08)' }}>
                            <Mic2Icon className="w-4 h-4" style={{ color: 'var(--brand-cyan)' }} />
                          </div>
                          <div>
                            <p className="font-medium text-sm" style={{ color: 'var(--brand-text)' }}>
                              {session.title || 'Practice Session'}
                            </p>
                            <p className="text-xs" style={{ color: 'var(--brand-text-secondary)' }}>
                              {format(new Date(session.createdAt), 'MMM d, yyyy')} · {session.duration}min
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-xs font-semibold px-2.5 py-1 rounded-lg mono"
                            style={{
                              background: session.accuracyScore >= 90
                                ? 'rgba(139, 249, 245, 0.12)'
                                : session.accuracyScore >= 70
                                  ? 'rgba(255, 162, 102, 0.12)'
                                  : 'rgba(239, 71, 111, 0.12)',
                              color: session.accuracyScore >= 90
                                ? 'var(--brand-cyan)'
                                : session.accuracyScore >= 70
                                  ? 'var(--brand-orange)'
                                  : 'var(--brand-pink)',
                            }}
                          >
                            {session.accuracyScore}%
                          </span>
                          <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-60 transition-opacity" style={{ color: 'var(--brand-text-secondary)' }} />
                        </div>
                      </button>
                    ))}
                    {(recentSessions as any[]).length === 0 && (
                      <div className="text-center py-12">
                        <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" style={{ color: 'var(--brand-muted)' }} />
                        <p className="caption">No sessions yet. Start practicing!</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div role="tabpanel" id="tabpanel-analytics" aria-labelledby="tab-analytics" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-4 lg:gap-6">
                <div className="glass rounded-2xl p-6">
                  <h2 className="title-md mb-4" style={{ color: 'var(--brand-text)' }}>Vocal Range Evolution</h2>
                  <RangeChart data={rangeData} />
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {[
                      { label: "Lowest Note", value: rangeData?.lowestNote || 'C2', color: 'var(--brand-cyan)' },
                      { label: "Highest Note", value: rangeData?.highestNote || 'E5', color: 'var(--brand-orange)' },
                      { label: "Octave Span", value: rangeData?.octaveSpan || 3.3, color: 'var(--brand-pink)' },
                    ].map((item) => (
                      <div key={item.label} className="text-center p-3 rounded-xl" style={{ background: 'var(--surface-2)' }}>
                        <div className="text-lg font-bold mono" style={{ color: item.color }}>{item.value}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--brand-text-secondary)' }}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass rounded-2xl p-6">
                  <h2 className="title-md mb-4" style={{ color: 'var(--brand-text)' }}>Pitch Stability Heatmap</h2>
                  <StabilityHeatmap />
                  <div className="mt-4 flex items-center justify-between">
                    <span className="caption">Last 30 days</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: 'hsl(152,100%,50%)' }} />
                      <span className="caption">Excellent</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                {[
                  { label: "Total Sessions", value: (stats as any)?.totalSessions || 247, sub: "+12 this week", color: 'var(--brand-cyan)', icon: <Zap className="w-5 h-5" /> },
                  { label: "Practice Time", value: `${Math.floor(((stats as any)?.totalPracticeTime || 5340) / 60)}h`, sub: "+4.5h this week", color: 'var(--brand-orange)', icon: <Clock className="w-5 h-5" /> },
                  { label: "Avg Accuracy", value: `${(stats as any)?.avgAccuracy || 85}%`, sub: "+3% this month", color: 'var(--brand-cyan)', icon: <TrendingUp className="w-5 h-5" /> },
                  { label: "Day Streak", value: (streak as any)?.currentStreak || 14, sub: "Personal best!", color: 'var(--brand-pink)', icon: <Flame className="w-5 h-5" /> },
                ].map((item) => (
                  <div key={item.label} className="glass rounded-2xl p-5 text-center">
                    <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center" style={{ background: `${item.color}15`, color: item.color }}>
                      {item.icon}
                    </div>
                    <div className="text-2xl font-bold mono mb-1" style={{ color: item.color }}>{item.value}</div>
                    <div className="text-xs font-medium mb-1" style={{ color: 'var(--brand-text-secondary)' }}>{item.label}</div>
                    <div className="text-xs font-medium" style={{ color: 'var(--brand-cyan)' }}>{item.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "achievements" && (
            <div role="tabpanel" id="tabpanel-achievements" aria-labelledby="tab-achievements" className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4">
                {achievements.map((achievement) => {
                  const isUnlocked = !!achievement.createdAt;
                  return (
                    <div
                      key={achievement.id}
                      className="rounded-2xl p-5 text-center transition-all duration-500 relative overflow-hidden"
                      style={{
                        background: isUnlocked ? 'var(--surface-2)' : 'var(--surface-1)',
                        border: isUnlocked ? '1px solid rgba(255, 162, 102, 0.2)' : '1px solid rgba(255,255,255,0.04)',
                        boxShadow: isUnlocked ? '0 0 30px rgba(255, 162, 102, 0.08)' : 'none',
                        filter: isUnlocked ? 'none' : 'grayscale(1)',
                        opacity: isUnlocked ? 1 : 0.45,
                      }}
                    >
                      {isUnlocked && (
                        <div
                          className="absolute inset-0 opacity-[0.03] pointer-events-none"
                          style={{ background: 'radial-gradient(circle at 50% 30%, var(--brand-orange), transparent 70%)' }}
                        />
                      )}
                      <div className="relative z-10">
                        <div
                          className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-all duration-300"
                          style={{
                            background: isUnlocked ? 'rgba(255, 162, 102, 0.12)' : 'rgba(255,255,255,0.04)',
                            boxShadow: isUnlocked ? '0 0 20px rgba(255, 162, 102, 0.15)' : 'none',
                          }}
                        >
                          <Award className="w-7 h-7" style={{ color: isUnlocked ? 'var(--brand-orange)' : 'var(--brand-muted)' }} />
                        </div>
                        <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--brand-text)' }}>{achievement.title}</h3>
                        <p className="text-xs mb-2" style={{ color: 'var(--brand-text-secondary)' }}>{achievement.description}</p>
                        {achievement.createdAt && (
                          <p className="text-xs font-medium" style={{ color: 'var(--brand-cyan)' }}>
                            {format(new Date(achievement.createdAt), 'MMM d, yyyy')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="glass rounded-2xl p-6">
                <h2 className="title-md mb-5" style={{ color: 'var(--brand-text)' }}>Achievement Progress</h2>
                <div className="mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="caption">Total Achievements</span>
                    <span className="text-sm font-semibold mono" style={{ color: 'var(--brand-text)' }}>
                      {totalCount}
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: totalCount ? '100%' : '0%',
                        background: 'linear-gradient(90deg, var(--brand-cyan), var(--brand-orange))',
                        boxShadow: '0 0 12px rgba(139, 249, 245, 0.3)',
                      }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  {[
                    { label: "Practice", color: 'var(--brand-orange)', type: 'practice' },
                    { label: "Social", color: 'var(--brand-cyan)', type: 'social' },
                    { label: "Special", color: 'var(--brand-pink)', type: 'special' },
                  ].map((tier) => (
                    <div key={tier.label} className="p-4 rounded-xl" style={{ background: 'var(--surface-2)' }}>
                      <Star className="w-7 h-7 mx-auto mb-2" style={{ color: tier.color }} />
                      <p className="text-xl font-bold mono" style={{ color: 'var(--brand-text)' }}>
                        {achievements.filter(a => a.type === tier.type).length}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--brand-text-secondary)' }}>{tier.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function StatCard({ label, value, icon, color, sub, progress }: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  sub: string;
  progress?: number;
}) {
  return (
    <div
      className="group relative overflow-hidden transition-all duration-300 hover:translate-y-[-2px]"
      style={{
        background: 'var(--surface-2)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderTopColor: 'rgba(255, 255, 255, 0.16)',
        borderRadius: '20px',
        padding: '18px',
        boxShadow: `0 4px 20px rgba(0,0,0,0.25), 0 0 20px ${color}08`,
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, borderRadius: '0 3px 3px 0', background: color, boxShadow: `0 0 12px ${color}40` }} />
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none transition-opacity duration-300 group-hover:opacity-[0.15]"
        style={{ background: `radial-gradient(circle at 80% 20%, ${color}, transparent 60%)` }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium" style={{ color: 'var(--brand-text-secondary)' }}>{label}</span>
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `${color}15`, color, border: `1px solid ${color}25`, boxShadow: `0 0 12px ${color}15` }}
          >
            {icon}
          </div>
        </div>
        <div className="text-2xl font-bold" style={{ color: 'var(--brand-text)' }}>{value}</div>
        {progress !== undefined && (
          <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${color}, ${color}CC)`, boxShadow: `0 0 12px ${color}50` }} />
          </div>
        )}
        <p className="text-xs mt-1.5 font-medium" style={{ color: 'var(--brand-text-secondary)' }}>{sub}</p>
      </div>
    </div>
  );
}

function Mic2Icon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <Music className={className} style={style} />;
}
