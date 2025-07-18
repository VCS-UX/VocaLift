import { useEffect, useRef } from 'react';

interface VocalAnatomyProps {
  currentRegister?: string;
  pitch?: number;
  isActive?: boolean;
}

export function VocalAnatomy({ currentRegister = 'Chest', pitch = 0, isActive = false }: VocalAnatomyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw head outline
    const centerX = canvas.width / 2;
    const headTop = 30;
    const headBottom = 280;
    const headWidth = 120;

    // Head silhouette
    ctx.strokeStyle = 'rgba(243, 246, 246, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    // Head profile
    ctx.moveTo(centerX - headWidth/2, headTop + 60);
    ctx.quadraticCurveTo(centerX - headWidth/2, headTop, centerX, headTop);
    ctx.quadraticCurveTo(centerX + headWidth/2, headTop, centerX + headWidth/2, headTop + 60);
    
    // Face
    ctx.lineTo(centerX + headWidth/2, headTop + 100);
    ctx.quadraticCurveTo(centerX + headWidth/2 + 20, headTop + 120, centerX + headWidth/2, headTop + 140);
    
    // Neck
    ctx.lineTo(centerX + headWidth/3, headBottom - 60);
    
    // Chest
    ctx.quadraticCurveTo(centerX + headWidth, headBottom, centerX + headWidth, headBottom + 50);
    ctx.lineTo(centerX + headWidth, canvas.height - 20);
    
    // Bottom
    ctx.lineTo(centerX - headWidth, canvas.height - 20);
    
    // Other side
    ctx.lineTo(centerX - headWidth, headBottom + 50);
    ctx.quadraticCurveTo(centerX - headWidth, headBottom, centerX - headWidth/3, headBottom - 60);
    ctx.lineTo(centerX - headWidth/2, headTop + 140);
    ctx.quadraticCurveTo(centerX - headWidth/2 - 20, headTop + 120, centerX - headWidth/2, headTop + 100);
    ctx.closePath();
    ctx.stroke();

    // Define resonance zones
    const zones = {
      chest: {
        y: headBottom + 50,
        height: 80,
        color: '#8BF9F5',
        label: 'Chest Voice',
        description: 'Chest cavity resonance'
      },
      chestMix: {
        y: headBottom - 30,
        height: 60,
        color: '#EF476F',
        label: 'Chest-Mix Passaggio',
        description: 'Transition zone'
      },
      mix: {
        y: headTop + 140,
        height: 60,
        color: '#8BF9F5',
        label: 'Mixed Voice',
        description: 'Nostrils to pineal gland'
      },
      mixHead: {
        y: headTop + 80,
        height: 60,
        color: '#EF476F',
        label: 'Mix-Head Passaggio',
        description: 'Transition zone'
      },
      head: {
        y: headTop,
        height: 80,
        color: '#8BF9F5',
        label: 'Head Voice',
        description: 'Pineal gland to back of head'
      }
    };

    // Draw active zones
    Object.entries(zones).forEach(([key, zone]) => {
      const isActiveZone = 
        (key === 'chest' && currentRegister === 'Chest') ||
        (key === 'chestMix' && currentRegister === 'Chest-Mix') ||
        (key === 'mix' && currentRegister === 'Mixed') ||
        (key === 'mixHead' && currentRegister === 'Mix-Head') ||
        (key === 'head' && currentRegister === 'Head');

      if (isActive && isActiveZone) {
        // Active zone glow
        const gradient = ctx.createRadialGradient(
          centerX, zone.y + zone.height/2, 0,
          centerX, zone.y + zone.height/2, headWidth
        );
        gradient.addColorStop(0, zone.color + '60');
        gradient.addColorStop(0.5, zone.color + '30');
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(centerX - headWidth, zone.y, headWidth * 2, zone.height);

        // Pulsing effect
        ctx.strokeStyle = zone.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.8;
        ctx.strokeRect(centerX - headWidth/2, zone.y, headWidth, zone.height);
        ctx.globalAlpha = 1;
      }

      // Zone indicators
      ctx.fillStyle = isActiveZone && isActive ? zone.color : 'rgba(243, 246, 246, 0.3)';
      ctx.font = '12px SF Pro Display';
      ctx.textAlign = 'right';
      ctx.fillText(zone.label, centerX - headWidth/2 - 10, zone.y + zone.height/2);
    });

    // Draw anatomical landmarks
    const landmarks = [
      { name: 'Chest Cavity', y: headBottom + 90, active: currentRegister === 'Chest' },
      { name: 'Nostrils', y: headTop + 150, active: currentRegister === 'Mixed' },
      { name: 'Pineal Gland', y: headTop + 90, active: currentRegister === 'Mixed' || currentRegister === 'Head' },
      { name: 'Back of Head', y: headTop + 40, active: currentRegister === 'Head' }
    ];

    landmarks.forEach(landmark => {
      if (isActive && landmark.active) {
        // Draw indicator dot
        ctx.beginPath();
        ctx.arc(centerX, landmark.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#8BF9F5';
        ctx.fill();
        
        // Label
        ctx.fillStyle = '#8BF9F5';
        ctx.font = '10px SF Pro Display';
        ctx.textAlign = 'center';
        ctx.fillText(landmark.name, centerX, landmark.y - 10);
      }
    });

    // Draw frequency indicator if pitch is provided
    if (isActive && pitch > 0) {
      const freqY = mapPitchToY(pitch, headTop, canvas.height - 20);
      
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(20, freqY);
      ctx.lineTo(canvas.width - 20, freqY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      ctx.fillStyle = '#00ff00';
      ctx.font = '12px SF Pro Display';
      ctx.textAlign = 'left';
      ctx.fillText(`${Math.round(pitch)}Hz`, 25, freqY - 5);
    }

  }, [currentRegister, pitch, isActive]);

  const mapPitchToY = (pitch: number, minY: number, maxY: number): number => {
    // Map pitch (80-1200Hz) to Y position
    const minPitch = 80;
    const maxPitch = 1200;
    const normalized = (pitch - minPitch) / (maxPitch - minPitch);
    return maxY - (normalized * (maxY - minY));
  };

  return (
    <div className="w-full">
      <div className="relative mb-4">
        <canvas
          ref={canvasRef}
          width={400}
          height={450}
          className="w-full h-full"
          style={{ maxWidth: '400px', maxHeight: '450px' }}
        />
      </div>
      
      {/* Redesigned Legend at Bottom */}
      <div className="ios-glass-dark rounded-xl p-4">
        <h4 className="sf-pro-display font-semibold text-[#F3F6F6] mb-3 text-center">Vocal Registers</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center space-x-3 p-2 rounded-lg bg-[#F3F6F6]/5">
            <div className="w-4 h-4 rounded-full bg-[#8BF9F5] flex-shrink-0" />
            <div>
              <div className="text-[#F3F6F6] font-medium text-sm">Chest</div>
              <div className="text-[#718F94] text-xs">Chest cavity</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-2 rounded-lg bg-[#F3F6F6]/5">
            <div className="w-4 h-4 rounded-full bg-[#EF476F] flex-shrink-0" />
            <div>
              <div className="text-[#F3F6F6] font-medium text-sm">Mixed</div>
              <div className="text-[#718F94] text-xs">Nostrils → Pineal</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-2 rounded-lg bg-[#F3F6F6]/5">
            <div className="w-4 h-4 rounded-full bg-[#EF476F] flex-shrink-0" />
            <div>
              <div className="text-[#F3F6F6] font-medium text-sm">Head</div>
              <div className="text-[#718F94] text-xs">Pineal → Back</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-2 rounded-lg bg-[#F3F6F6]/5">
            <div className="w-4 h-4 rounded-full bg-gradient-to-r from-[#8BF9F5] to-[#EF476F] flex-shrink-0" />
            <div>
              <div className="text-[#F3F6F6] font-medium text-sm">Passaggio</div>
              <div className="text-[#718F94] text-xs">Transition zones</div>
            </div>
          </div>
        </div>
        
        {/* Active Register Indicator */}
        {isActive && (
          <div className="mt-3 pt-3 border-t border-[#F3F6F6]/10">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-[#8BF9F5] animate-pulse" />
              <span className="text-[#8BF9F5] text-sm font-medium">
                Currently detecting: {currentRegister}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}