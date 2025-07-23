import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import RangeChart from "@/components/analytics/range-chart";
import StabilityHeatmap from "@/components/analytics/stability-heatmap";
import { 
  TrendingUp, 
  Target, 
  Award, 
  Clock, 
  BarChart3, 
  Trophy, 
  Flame,
  Activity,
  Music,
  Mic,
  Calendar,
  ChevronRight,
  Star
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import type { User, FloorProgress, UserProgress, Achievement } from "@shared/schema";

export default function Dashboard() {
  const userId = 1; // TODO: Get from auth context
  
  // Fetch user data
  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', userId],
  });

  // Fetch progress data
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

  // Fetch analytics data
  const { data: stats } = useQuery({
    queryKey: ['/api/sessions', userId, 'stats'],
  });

  const { data: rangeData } = useQuery({
    queryKey: ['/api/analytics', userId, 'range'],
  });

  const { data: recentSessions = [] } = useQuery({
    queryKey: [`/api/sessions/${userId}/recent`],
  });

  // Calculate overall progress
  const currentFloor = user?.currentFloor || 1;
  const totalFloors = 5;
  const overallProgress = (currentFloor / totalFloors) * 100;

  // Get current floor details
  const currentFloorData = floorProgress.find(fp => fp.floor === currentFloor);
  const floorCompletionPercent = currentFloorData 
    ? Math.round((currentFloorData.exercisesCompleted / currentFloorData.totalExercises) * 100)
    : 0;

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-[#8BF9F5] to-[#FFA266] bg-clip-text text-transparent mb-2">
          Dashboard
        </h1>
        <p className="text-[#718F94]">Track your progress and analyze your performance</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#718F94]">Current Floor</CardTitle>
            <Music className="h-4 w-4 text-[#8BF9F5]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#F3F6F6]">Floor {currentFloor}</div>
            <Progress value={floorCompletionPercent} className="mt-2 h-2" />
            <p className="text-xs text-[#718F94] mt-1">{floorCompletionPercent}% complete</p>
          </CardContent>
        </Card>

        <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#718F94]">Practice Streak</CardTitle>
            <Flame className="h-4 w-4 text-[#EF476F]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#F3F6F6]">{streak?.currentStreak || 0} days</div>
            <p className="text-xs text-[#718F94] mt-1">
              Best: {streak?.longestStreak || 0} days
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#718F94]">Total Score</CardTitle>
            <Trophy className="h-4 w-4 text-[#FFA266]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#F3F6F6]">{user?.totalScore || 0}</div>
            <p className="text-xs text-[#718F94] mt-1">
              Top {Math.round((user?.totalScore || 0) / 20)}%
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#718F94]">Practice Time</CardTitle>
            <Clock className="h-4 w-4 text-[#8BF9F5]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#F3F6F6]">
              {Math.floor((user?.practiceTimeMinutes || 0) / 60)}h
            </div>
            <p className="text-xs text-[#718F94] mt-1">
              {user?.practiceTimeMinutes || 0} total minutes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="progress" className="space-y-6">
        <TabsList className="w-full h-auto p-1 bg-[#3A3A3A]/60 flex flex-nowrap overflow-x-auto scrollbar-thin scrollbar-thumb-[#718F94] scrollbar-track-transparent">
          <TabsTrigger value="progress" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] px-3 py-2 text-sm">Progress</TabsTrigger>
          <TabsTrigger value="analytics" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] px-3 py-2 text-sm">Analytics</TabsTrigger>
          <TabsTrigger value="achievements" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] px-3 py-2 text-sm">Achievements</TabsTrigger>
        </TabsList>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-6">
          {/* Elevator Progress */}
          <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#8BF9F5]" />
                Elevator Progress
              </CardTitle>
              <CardDescription className="text-[#718F94]">
                Your journey through the vocal registers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[5, 4, 3, 2, 1].map((floor) => {
                  const floorData = floorProgress.find(fp => fp.floor === floor);
                  const isUnlocked = floorData?.unlocked || false;
                  const isCurrent = floor === currentFloor;
                  const progress = floorData 
                    ? (floorData.exercisesCompleted / floorData.totalExercises) * 100 
                    : 0;

                  return (
                    <div key={floor} className={`p-4 rounded-lg border ${
                      isCurrent 
                        ? 'bg-[#8BF9F5]/10 border-[#8BF9F5]' 
                        : isUnlocked 
                          ? 'bg-[#3A3A3A]/40 border-[#718F94]/50' 
                          : 'bg-[#3A3A3A]/20 border-[#718F94]/20'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            isCurrent 
                              ? 'bg-[#8BF9F5] text-[#3A3A3A]' 
                              : isUnlocked 
                                ? 'bg-[#718F94] text-[#3A3A3A]' 
                                : 'bg-[#3A3A3A] text-[#718F94]'
                          }`}>
                            {floor}
                          </div>
                          <div>
                            <h4 className={`font-semibold ${
                              isUnlocked ? 'text-[#F3F6F6]' : 'text-[#718F94]'
                            }`}>
                              Floor {floor}: {
                                floor === 1 ? 'Vocal Fry' :
                                floor === 2 ? 'Modal Voice' :
                                floor === 3 ? 'Mixed Voice' :
                                floor === 4 ? 'Head Voice' :
                                'Whistle Register'
                              }
                            </h4>
                            {isUnlocked && floorData && (
                              <p className="text-sm text-[#718F94]">
                                {floorData.exercisesCompleted}/{floorData.totalExercises} exercises
                              </p>
                            )}
                          </div>
                        </div>
                        {isUnlocked && (
                          <span className="text-sm font-medium text-[#8BF9F5]">
                            {Math.round(progress)}%
                          </span>
                        )}
                      </div>
                      {isUnlocked && (
                        <Progress value={progress} className="h-2" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recent Sessions */}
          <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#FFA266]" />
                Recent Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <div className="space-y-4">
                  {recentSessions.map((session: any) => (
                    <div key={session.id} className="flex items-center justify-between p-3 rounded-lg bg-[#3A3A3A]/40">
                      <div>
                        <p className="font-medium text-[#F3F6F6]">{session.title || 'Practice Session'}</p>
                        <p className="text-sm text-[#718F94]">
                          {format(new Date(session.createdAt), 'MMM d, yyyy')} • {session.duration}min
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[#8BF9F5] border-[#8BF9F5]">
                          {session.accuracyScore}%
                        </Badge>
                        <ChevronRight className="w-4 h-4 text-[#718F94]" />
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Vocal Range Map */}
            <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
              <CardHeader>
                <CardTitle>Vocal Range Evolution</CardTitle>
              </CardHeader>
              <CardContent>
                <RangeChart data={rangeData} />
                <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold text-[#8BF9F5]">
                      {(rangeData as any)?.lowestNote || 'C2'}
                    </div>
                    <div className="text-sm text-[#718F94]">Lowest Note</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#FFA266]">
                      {(rangeData as any)?.highestNote || 'E5'}
                    </div>
                    <div className="text-sm text-[#718F94]">Highest Note</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#EF476F]">
                      {(rangeData as any)?.octaveSpan || 3.3}
                    </div>
                    <div className="text-sm text-[#718F94]">Octave Span</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pitch Stability Heatmap */}
            <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
              <CardHeader>
                <CardTitle>Pitch Stability Heatmap</CardTitle>
              </CardHeader>
              <CardContent>
                <StabilityHeatmap />
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-[#718F94]">Last 30 days</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-[hsl(152,100%,50%)] rounded-sm"></div>
                    <span className="text-[#718F94]">Excellent</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Progress Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <Card className="bg-[#3A3A3A]/60 border-[#718F94] text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[#8BF9F5] mb-2">
                  {(stats as any)?.totalSessions || 247}
                </div>
                <div className="text-sm text-[#718F94]">Total Sessions</div>
                <div className="text-xs text-[#8BF9F5] mt-1">+12 this week</div>
              </CardContent>
            </Card>
            <Card className="bg-[#3A3A3A]/60 border-[#718F94] text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[#FFA266] mb-2">
                  {Math.floor(((stats as any)?.totalPracticeTime || 5340) / 60)}h
                </div>
                <div className="text-sm text-[#718F94]">Practice Time</div>
                <div className="text-xs text-[#8BF9F5] mt-1">+4.5h this week</div>
              </CardContent>
            </Card>
            <Card className="bg-[#3A3A3A]/60 border-[#718F94] text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[#8BF9F5] mb-2">
                  {(stats as any)?.avgAccuracy || 85}%
                </div>
                <div className="text-sm text-[#718F94]">Avg Accuracy</div>
                <div className="text-xs text-[#8BF9F5] mt-1">+3% this month</div>
              </CardContent>
            </Card>
            <Card className="bg-[#3A3A3A]/60 border-[#718F94] text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[#EF476F] mb-2">
                  {(streak as any)?.currentStreak || 14}
                </div>
                <div className="text-sm text-[#718F94]">Day Streak</div>
                <div className="text-xs text-[#8BF9F5] mt-1">Personal best!</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {achievements.map((achievement) => (
              <Card 
                key={achievement.id} 
                className={`bg-[#3A3A3A]/60 border-[#718F94] text-center transition-all ${
                  achievement.unlockedAt ? 'opacity-100' : 'opacity-50'
                }`}
              >
                <CardContent className="p-6">
                  <div className="mb-4">
                    <Award className={`w-12 h-12 mx-auto ${
                      achievement.unlockedAt ? 'text-[#FFA266]' : 'text-[#718F94]'
                    }`} />
                  </div>
                  <h4 className="font-semibold text-[#F3F6F6] mb-1">{achievement.name}</h4>
                  <p className="text-xs text-[#718F94] mb-2">{achievement.description}</p>
                  {achievement.unlockedAt && (
                    <p className="text-xs text-[#8BF9F5]">
                      {format(new Date(achievement.unlockedAt), 'MMM d, yyyy')}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Achievement Stats */}
          <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
            <CardHeader>
              <CardTitle>Achievement Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-[#718F94]">Total Achievements</span>
                    <span className="text-sm font-medium text-[#F3F6F6]">
                      {achievements.filter(a => a.unlockedAt).length} / {achievements.length}
                    </span>
                  </div>
                  <Progress 
                    value={(achievements.filter(a => a.unlockedAt).length / achievements.length) * 100} 
                    className="h-2"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4 mt-6 text-center">
                  <div>
                    <Star className="w-8 h-8 mx-auto mb-2 text-[#FFA266]" />
                    <p className="text-2xl font-bold text-[#F3F6F6]">
                      {achievements.filter(a => a.category === 'gold').length}
                    </p>
                    <p className="text-xs text-[#718F94]">Gold</p>
                  </div>
                  <div>
                    <Star className="w-8 h-8 mx-auto mb-2 text-[#718F94]" />
                    <p className="text-2xl font-bold text-[#F3F6F6]">
                      {achievements.filter(a => a.category === 'silver').length}
                    </p>
                    <p className="text-xs text-[#718F94]">Silver</p>
                  </div>
                  <div>
                    <Star className="w-8 h-8 mx-auto mb-2 text-[#8BF9F5]" />
                    <p className="text-2xl font-bold text-[#F3F6F6]">
                      {achievements.filter(a => a.category === 'bronze').length}
                    </p>
                    <p className="text-xs text-[#718F94]">Bronze</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
