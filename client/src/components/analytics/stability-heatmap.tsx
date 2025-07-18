import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StabilityHeatmap() {
  // Generate mock heatmap data for 7 days x 8 time slots
  const generateHeatmapData = () => {
    const data = [];
    const colors = [
      'bg-[hsl(152,100%,50%)]/80',
      'bg-[hsl(152,100%,50%)]/60',
      'bg-[hsl(195,100%,50%)]/80',
      'bg-[hsl(195,100%,50%)]/60',
      'bg-[hsl(258,84%,68%)]/80',
      'bg-[hsl(258,84%,68%)]/40',
      'bg-gray-700',
    ];

    for (let day = 0; day < 7; day++) {
      const dayData = [];
      for (let slot = 0; slot < 8; slot++) {
        const colorIndex = Math.floor(Math.random() * colors.length);
        dayData.push({
          value: Math.random() * 100,
          color: colors[colorIndex],
        });
      }
      data.push(dayData);
    }
    return data;
  };

  const heatmapData = generateHeatmapData();
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <Card className="bg-[hsl(0,0%,10.2%)] rounded-lg p-4 h-64">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium text-gray-300">Daily Practice Sessions</h4>
        <div className="flex items-center space-x-2 text-xs text-[#718F94]">
          <span>Less</span>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-700 rounded-sm"></div>
            <div className="w-2 h-2 bg-[hsl(258,84%,68%)]/40 rounded-sm"></div>
            <div className="w-2 h-2 bg-[hsl(195,100%,50%)]/60 rounded-sm"></div>
            <div className="w-2 h-2 bg-[hsl(152,100%,50%)]/80 rounded-sm"></div>
          </div>
          <span>More</span>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1 h-40">
        {heatmapData.map((dayData, dayIndex) => (
          <div key={dayIndex} className="flex flex-col h-full">
            <div className="text-xs text-[#718F94] text-center mb-2">
              {days[dayIndex]}
            </div>
            <div className="flex-1 grid grid-rows-8 gap-1">
              {dayData.map((slot, slotIndex) => (
                <div
                  key={slotIndex}
                  className={cn(
                    "w-full h-full rounded-sm transition-all hover:scale-110 cursor-pointer",
                    slot.color
                  )}
                  title={`${days[dayIndex]} ${slotIndex + 1}:00 - Stability: ${Math.round(slot.value)}%`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
