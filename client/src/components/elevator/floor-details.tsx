import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { FloorProgress } from "@shared/schema";

interface FloorDetailsProps {
  floor: number;
  floors: FloorProgress[];
}

const floorInfo = {
  1: { name: "Vocal Fry", description: "Master the lowest register with control and precision", exercise: "Vocal Fry Control" },
  2: { name: "Chest Voice", description: "Develop power and resonance in your lower register", exercise: "Chest Voice Resonance" },
  3: { name: "Mixed Voice", description: "Seamlessly blend chest and head voice for versatility", exercise: "Smooth Register Transitions" },
  4: { name: "Head Voice", description: "Achieve clarity and power in your upper register", exercise: "Head Voice Clarity" },
  5: { name: "Whistle Register", description: "Access the highest frequencies with control", exercise: "Whistle Register Access" },
};

export default function FloorDetails({ floor, floors }: FloorDetailsProps) {
  const floorProgress = floors.find(f => f.floor === floor);
  const info = floorInfo[floor as keyof typeof floorInfo];
  
  if (!info) return null;

  const progressPercentage = floorProgress 
    ? Math.round((floorProgress.exercisesCompleted / floorProgress.totalExercises) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-[hsl(195,100%,50%)]">
            {info.name} Mastery
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Progress</span>
              <div className="w-32">
                <Progress value={progressPercentage} className="h-2" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Exercises Completed</span>
              <span className="mono text-[hsl(195,100%,50%)]">
                {floorProgress?.exercisesCompleted || 0}/{floorProgress?.totalExercises || 18}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Accuracy Score</span>
              <span className="mono text-[hsl(152,100%,50%)]">
                {floorProgress?.accuracyScore ? Math.round(floorProgress.accuracyScore * 100) : 0}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Current Exercise</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-r from-[hsl(195,100%,50%)]/20 to-[hsl(258,84%,68%)]/20 p-4 rounded-lg mb-4">
            <h5 className="font-semibold text-[hsl(195,100%,50%)]">{info.exercise}</h5>
            <p className="text-sm text-gray-300 mt-1">{info.description}</p>
          </div>
          <Button 
            className="w-full bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] hover:from-[hsl(195,100%,50%)]/80 hover:to-[hsl(258,84%,68%)]/80 text-[#F3F6F6] py-3 rounded-full font-semibold transition-all transform hover:scale-105"
            disabled={!floorProgress?.unlocked}
          >
            {floorProgress?.unlocked ? 'Start Exercise' : 'Unlock Required'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
