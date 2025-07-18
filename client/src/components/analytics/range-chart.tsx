import { Card } from "@/components/ui/card";
import { useEffect, useRef } from "react";

interface RangeChartProps {
  data: {
    lowestNote: string;
    highestNote: string;
    octaveSpan: number;
    rangeHistory: Array<{ date: string; range: number }>;
  } | undefined;
}

export default function RangeChart({ data }: RangeChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    updateCanvasSize();

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw range evolution chart
    const margin = 40;
    const chartWidth = canvas.width - margin * 2;
    const chartHeight = canvas.height - margin * 2;

    if (data.rangeHistory.length > 0) {
      const maxRange = Math.max(...data.rangeHistory.map(d => d.range));
      const minRange = Math.min(...data.rangeHistory.map(d => d.range));
      const rangeSpan = maxRange - minRange || 1;

      // Draw grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      
      for (let i = 0; i <= 5; i++) {
        const y = margin + (i / 5) * chartHeight;
        ctx.beginPath();
        ctx.moveTo(margin, y);
        ctx.lineTo(margin + chartWidth, y);
        ctx.stroke();
      }

      // Draw range line
      ctx.strokeStyle = 'hsl(195, 100%, 50%)';
      ctx.lineWidth = 3;
      ctx.beginPath();

      data.rangeHistory.forEach((point, index) => {
        const x = margin + (index / (data.rangeHistory.length - 1)) * chartWidth;
        const y = margin + chartHeight - ((point.range - minRange) / rangeSpan) * chartHeight;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      // Draw points
      ctx.fillStyle = 'hsl(195, 100%, 50%)';
      data.rangeHistory.forEach((point, index) => {
        const x = margin + (index / (data.rangeHistory.length - 1)) * chartWidth;
        const y = margin + chartHeight - ((point.range - minRange) / rangeSpan) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, [data]);

  if (!data) {
    return (
      <Card className="bg-[hsl(0,0%,10.2%)] rounded-lg p-4 h-64 flex items-center justify-center">
        <div className="text-center">
          <div className="synesthetic-wave w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="text-[#718F94] text-sm">Loading range data...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-[hsl(0,0%,10.2%)] rounded-lg p-4 h-64 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ width: '100%', height: '100%' }}
      />
    </Card>
  );
}
