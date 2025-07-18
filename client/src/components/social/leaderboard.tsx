import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface LeaderboardEntry {
  user: {
    id: number;
    username: string;
    currentFloor: number;
  };
  score: number;
  floor: number;
  accuracyScore: number;
}

interface LeaderboardProps {
  leaderboard: LeaderboardEntry[];
}

export default function Leaderboard({ leaderboard }: LeaderboardProps) {
  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)]';
      case 2:
        return 'bg-gradient-to-r from-[hsl(258,84%,68%)] to-[hsl(320,100%,50%)]';
      case 3:
        return 'bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(152,100%,50%)]';
      default:
        return 'bg-gray-600';
    }
  };

  return (
    <Card className="glassmorphism">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Community Leaderboard</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {leaderboard.slice(0, 10).map((entry, index) => {
            const rank = index + 1;
            const isCurrentUser = entry.user.id === 1; // Assuming user ID 1 is current user
            
            return (
              <div
                key={entry.user.id}
                className={cn(
                  "flex items-center justify-between p-4 rounded-lg transition-all",
                  isCurrentUser 
                    ? "bg-[hsl(0,0%,10.2%)] border-2 border-[hsl(195,100%,50%)]" 
                    : "bg-[hsl(0,0%,10.2%)]"
                )}
              >
                <div className="flex items-center space-x-4">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-[#F3F6F6]",
                    getRankColor(rank)
                  )}>
                    {rank}
                  </div>
                  <div>
                    <div className={cn(
                      "font-semibold",
                      isCurrentUser && "text-[hsl(195,100%,50%)]"
                    )}>
                      {isCurrentUser ? 'You' : entry.user.username}
                    </div>
                    <div className="text-sm text-[#718F94]">
                      Floor {entry.floor} • {entry.accuracyScore}% accuracy
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={cn(
                    "text-lg font-bold mono",
                    isCurrentUser ? "text-[hsl(195,100%,50%)]" : "text-[hsl(152,100%,50%)]"
                  )}>
                    {entry.score.toLocaleString()}
                  </div>
                  <div className="text-sm text-[#718F94]">points</div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
