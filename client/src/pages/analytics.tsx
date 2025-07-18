import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import RangeChart from "@/components/analytics/range-chart";
import StabilityHeatmap from "@/components/analytics/stability-heatmap";
import AchievementShare from "@/components/social/achievement-share";
import Leaderboard from "@/components/social/leaderboard";

export default function Analytics() {
  const { data: stats } = useQuery({
    queryKey: ['/api/sessions', 1, 'stats'],
  });

  const { data: rangeData } = useQuery({
    queryKey: ['/api/analytics', 1, 'range'],
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['/api/leaderboard'],
  });

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Performance Analytics */}
      <Card className="glassmorphism mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
              Performance Analytics
            </CardTitle>
            <div className="flex space-x-4">
              <Button 
                variant="outline" 
                className="glassmorphism hover:bg-[#F3F6F6]/10 px-4 py-2 rounded-lg text-sm transition-all"
              >
                Export PDF
              </Button>
              <Button 
                variant="outline" 
                className="glassmorphism hover:bg-[#F3F6F6]/10 px-4 py-2 rounded-lg text-sm transition-all"
              >
                Share Progress
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            {/* Vocal Range Map */}
            <Card className="glassmorphism">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Vocal Range Evolution</CardTitle>
              </CardHeader>
              <CardContent>
                <RangeChart data={rangeData} />
                <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold text-[hsl(195,100%,50%)] mono">
                      {rangeData?.lowestNote || 'C2'}
                    </div>
                    <div className="text-sm text-[#718F94]">Lowest Note</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[hsl(258,84%,68%)] mono">
                      {rangeData?.highestNote || 'E5'}
                    </div>
                    <div className="text-sm text-[#718F94]">Highest Note</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[hsl(152,100%,50%)] mono">
                      {rangeData?.octaveSpan || 3.3}
                    </div>
                    <div className="text-sm text-[#718F94]">Octave Span</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pitch Stability Heatmap */}
            <Card className="glassmorphism">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Pitch Stability Heatmap</CardTitle>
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
            <Card className="glassmorphism text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[hsl(195,100%,50%)] mono mb-2">
                  {stats?.totalSessions || 247}
                </div>
                <div className="text-sm text-[#718F94]">Total Sessions</div>
                <div className="text-xs text-[hsl(152,100%,50%)] mt-1">+12 this week</div>
              </CardContent>
            </Card>
            <Card className="glassmorphism text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[hsl(258,84%,68%)] mono mb-2">
                  {Math.floor((stats?.totalPracticeTime || 5340) / 60)}h
                </div>
                <div className="text-sm text-[#718F94]">Practice Time</div>
                <div className="text-xs text-[hsl(152,100%,50%)] mt-1">+4.5h this week</div>
              </CardContent>
            </Card>
            <Card className="glassmorphism text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[hsl(152,100%,50%)] mono mb-2">
                  {stats?.avgAccuracy || 85}%
                </div>
                <div className="text-sm text-[#718F94]">Avg Accuracy</div>
                <div className="text-xs text-[hsl(152,100%,50%)] mt-1">+3% this month</div>
              </CardContent>
            </Card>
            <Card className="glassmorphism text-center">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-[hsl(320,100%,50%)] mono mb-2">
                  {stats?.streak || 14}
                </div>
                <div className="text-sm text-[#718F94]">Day Streak</div>
                <div className="text-xs text-[hsl(152,100%,50%)] mt-1">Personal best!</div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Social Features */}
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
            Community & Sharing
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-8">
            <AchievementShare />
            <Leaderboard leaderboard={leaderboard || []} />
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
