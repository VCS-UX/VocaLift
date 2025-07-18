import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { FloorProgress } from "@shared/schema";

interface ElevatorFloorsProps {
  floors: FloorProgress[];
  selectedFloor: number;
  onFloorSelect: (floor: number) => void;
  currentFloor: number;
}

const floorData = [
  { floor: 5, name: "Whistle Register", description: "Ultra-high frequencies", color: "text-[hsl(320,100%,50%)]", icon: "🔒" },
  { floor: 4, name: "Head Voice", description: "Upper register mastery", color: "text-[hsl(258,84%,68%)]", icon: "🔒" },
  { floor: 3, name: "Mixed Voice", description: "Blend chest & head", color: "text-[hsl(195,100%,50%)]", icon: "✓" },
  { floor: 2, name: "Chest Voice", description: "Lower register foundation", color: "text-[hsl(152,100%,50%)]", icon: "✓" },
  { floor: 1, name: "Vocal Fry", description: "Lowest register", color: "text-[#718F94]", icon: "✓" },
];

export default function ElevatorFloors({ floors, selectedFloor, onFloorSelect, currentFloor }: ElevatorFloorsProps) {
  const getFloorProgress = (floor: number) => {
    return floors.find(f => f.floor === floor);
  };

  return (
    <div className="relative">
      <Card className="bg-gradient-to-b from-[hsl(0,0%,10.2%)] to-[hsl(0,0%,5.9%)] p-6 min-h-96">
        <div className="text-center mb-4">
          <span className="text-sm text-[#718F94] mono">Current Floor</span>
          <div className="text-3xl font-bold text-[hsl(195,100%,50%)]">{currentFloor}</div>
        </div>
        
        <div className="space-y-4">
          {floorData.map((floorInfo) => {
            const progress = getFloorProgress(floorInfo.floor);
            const isUnlocked = progress?.unlocked || false;
            const isCompleted = progress?.completed || false;
            const isCurrent = currentFloor === floorInfo.floor;
            const isSelected = selectedFloor === floorInfo.floor;
            
            return (
              <div
                key={floorInfo.floor}
                className={cn(
                  "elevator-floor glassmorphism p-4 rounded-lg cursor-pointer transition-all",
                  isSelected && "border-2 border-[hsl(195,100%,50%)] neon-glow",
                  isCurrent && "border-2 border-[hsl(195,100%,50%)]",
                  !isUnlocked && "opacity-60"
                )}
                onClick={() => onFloorSelect(floorInfo.floor)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className={cn("font-semibold", floorInfo.color)}>
                      Floor {floorInfo.floor}: {floorInfo.name}
                    </div>
                    <div className="text-sm text-[#718F94]">{floorInfo.description}</div>
                  </div>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    isUnlocked 
                      ? isCompleted 
                        ? "bg-[hsl(152,100%,50%)]" 
                        : "bg-[hsl(195,100%,50%)]"
                      : "bg-gray-700"
                  )}>
                    {isUnlocked ? (isCompleted ? "✓" : "○") : "🔒"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
