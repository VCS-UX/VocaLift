import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface VocalAnatomyProps {
  currentRegister?: string;
  pitch?: number;
  isActive?: boolean;
  onRegisterClick?: (register: string) => void;
}

export function VocalAnatomy({ currentRegister = 'Chest', pitch = 0, isActive = false, onRegisterClick }: VocalAnatomyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [animationFrame, setAnimationFrame] = useState(0);

  // Define zones for interactivity
  const zones = {
    chest: {
      y: 330,
      height: 80,
      color: '#8BF9F5',
      label: 'Chest Voice',
      description: 'Chest cavity resonance',
      frequency: '130-330Hz',
      register: 'Chest'
    },
    chestMix: {
      y: 250,
      height: 60,
      color: '#EF476F',
      label: 'Chest-Mix Passaggio',
      description: 'Transition zone',
      frequency: '330-349Hz',
      register: 'Chest-Mix'
    },
    mix: {
      y: 170,
      height: 60,
      color: '#8BF9F5',
      label: 'Mixed Voice',
      description: 'Nostrils to pineal gland',
      frequency: '349-440Hz',
      register: 'Mixed'
    },
    mixHead: {
      y: 110,
      height: 60,
      color: '#EF476F',
      label: 'Mix-Head Passaggio',
      description: 'Transition zone',
      frequency: '440-493Hz',
      register: 'Mix-Head'
    },
    head: {
      y: 30,
      height: 80,
      color: '#8BF9F5',
      label: 'Head Voice',
      description: 'Pineal gland to back of head',
      frequency: '493-700Hz',
      register: 'Head'
    }
  };

  // Handle mouse movement for hover effects
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setMousePos({ x, y });

    // Check which zone is hovered
    let foundZone = null;
    Object.entries(zones).forEach(([key, zone]) => {
      if (y >= zone.y && y <= zone.y + zone.height && x >= 60 && x <= 340) {
        foundZone = key;
      }
    });
    setHoveredZone(foundZone);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (hoveredZone && onRegisterClick) {
      const zone = zones[hoveredZone as keyof typeof zones];
      onRegisterClick(zone.register);
    }
  };

  // Animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationFrame(prev => (prev + 1) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set up gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGradient.addColorStop(0, 'rgba(58, 58, 58, 0.2)');
    bgGradient.addColorStop(1, 'rgba(58, 58, 58, 0.05)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw head outline
    const centerX = canvas.width / 2;
    const headTop = 30;
    const headBottom = 280;
    const headWidth = 120;

    // Enhanced head silhouette with glow effect
    ctx.save();
    ctx.shadowColor = '#8BF9F5';
    ctx.shadowBlur = isActive ? 10 : 5;
    ctx.strokeStyle = isActive ? 'rgba(139, 249, 245, 0.6)' : 'rgba(243, 246, 246, 0.4)';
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
    ctx.restore();

    // Draw interactive zones with enhanced visuals
    Object.entries(zones).forEach(([key, zone]) => {
      const isActiveZone = zone.register === currentRegister;
      const isHovered = hoveredZone === key;
      
      // Zone background with animation
      if (isActive && isActiveZone) {
        // Animated glow effect
        const glowIntensity = Math.sin(animationFrame * Math.PI / 180) * 0.3 + 0.5;
        const gradient = ctx.createRadialGradient(
          centerX, zone.y + zone.height/2, 0,
          centerX, zone.y + zone.height/2, headWidth * 1.2
        );
        gradient.addColorStop(0, zone.color + Math.round(glowIntensity * 100).toString(16));
        gradient.addColorStop(0.5, zone.color + '40');
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(centerX - headWidth, zone.y, headWidth * 2, zone.height);
        
        // Pulsing border
        ctx.strokeStyle = zone.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = glowIntensity;
        ctx.strokeRect(centerX - headWidth/2 - 10, zone.y, headWidth + 20, zone.height);
        ctx.globalAlpha = 1;
      }
      
      // Hover effect
      if (isHovered) {
        ctx.fillStyle = zone.color + '20';
        ctx.fillRect(centerX - headWidth/2 - 10, zone.y, headWidth + 20, zone.height);
        
        ctx.strokeStyle = zone.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(centerX - headWidth/2 - 10, zone.y, headWidth + 20, zone.height);
        ctx.setLineDash([]);
      }
      
      // Zone label with enhanced styling
      ctx.save();
      ctx.font = isActiveZone ? 'bold 14px SF Pro Display' : '13px SF Pro Display';
      ctx.fillStyle = isActiveZone && isActive ? zone.color : 
                     isHovered ? zone.color : 
                     'rgba(243, 246, 246, 0.7)';
      ctx.textAlign = 'right';
      ctx.fillText(zone.label, centerX - headWidth/2 - 15, zone.y + zone.height/2 + 5);
      
      // Frequency range
      ctx.font = '11px SF Pro Display';
      ctx.fillStyle = 'rgba(113, 143, 148, 0.8)';
      ctx.fillText(zone.frequency, centerX - headWidth/2 - 15, zone.y + zone.height/2 + 20);
      ctx.restore();
    });



    // Draw anatomical landmarks with enhanced visuals
    const landmarks = [
      { name: 'Chest Cavity', y: 370, active: currentRegister === 'Chest', icon: '🫁' },
      { name: 'Nostrils', y: 200, active: currentRegister === 'Mixed', icon: '👃' },
      { name: 'Pineal Gland', y: 120, active: currentRegister === 'Mixed' || currentRegister === 'Head', icon: '🧠' },
      { name: 'Back of Head', y: 70, active: currentRegister === 'Head', icon: '💆' }
    ];

    landmarks.forEach(landmark => {
      const isLandmarkActive = isActive && landmark.active;
      
      // Draw connection line
      if (isLandmarkActive) {
        ctx.save();
        ctx.strokeStyle = '#8BF9F5';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(centerX + headWidth/2 + 20, landmark.y);
        ctx.lineTo(centerX + headWidth/2 + 60, landmark.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      
      // Draw indicator dot with glow
      ctx.beginPath();
      ctx.arc(centerX, landmark.y, isLandmarkActive ? 6 : 4, 0, Math.PI * 2);
      
      if (isLandmarkActive) {
        ctx.save();
        ctx.shadowColor = '#8BF9F5';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#8BF9F5';
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(113, 143, 148, 0.5)';
        ctx.fill();
      }
      
      // Label with enhanced styling
      if (isLandmarkActive) {
        ctx.fillStyle = '#8BF9F5';
        ctx.font = 'bold 11px SF Pro Display';
        ctx.textAlign = 'left';
        ctx.fillText(landmark.name, centerX + headWidth/2 + 65, landmark.y + 4);
      }
    });

    // Draw frequency indicator with enhanced visuals
    if (isActive && pitch > 0) {
      const freqY = mapPitchToY(pitch, headTop, canvas.height - 20);
      
      // Gradient line
      const lineGradient = ctx.createLinearGradient(20, freqY, canvas.width - 20, freqY);
      lineGradient.addColorStop(0, 'transparent');
      lineGradient.addColorStop(0.1, '#FFA266');
      lineGradient.addColorStop(0.9, '#FFA266');
      lineGradient.addColorStop(1, 'transparent');
      
      ctx.strokeStyle = lineGradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, freqY);
      ctx.lineTo(canvas.width - 20, freqY);
      ctx.stroke();
      
      // Frequency label with background
      ctx.fillStyle = 'rgba(255, 162, 102, 0.2)';
      ctx.fillRect(15, freqY - 20, 80, 25);
      
      ctx.fillStyle = '#FFA266';
      ctx.font = 'bold 14px SF Pro Display';
      ctx.textAlign = 'left';
      ctx.fillText(`${Math.round(pitch)}Hz`, 25, freqY - 3);
    }

  }, [currentRegister, pitch, isActive, animationFrame, hoveredZone]);

  const mapPitchToY = (pitch: number, minY: number, maxY: number): number => {
    // Map pitch (80-1200Hz) to Y position
    const minPitch = 80;
    const maxPitch = 1200;
    const normalized = (pitch - minPitch) / (maxPitch - minPitch);
    return maxY - (normalized * (maxY - minY));
  };

  return (
    <div className="w-full">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={450}
          className="w-full h-full cursor-pointer transition-transform hover:scale-105"
          style={{ maxWidth: '400px', maxHeight: '450px' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredZone(null)}
          onClick={handleClick}
        />
        
        {/* Hover tooltip */}
        <AnimatePresence>
          {hoveredZone && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute pointer-events-none bg-[#3A3A3A]/95 backdrop-blur-xl border border-[#718F94]/30 rounded-lg p-3 shadow-xl"
              style={{
                left: mousePos.x + 20,
                top: mousePos.y - 20,
                maxWidth: '200px'
              }}
            >
              <div className="text-[#F3F6F6] font-semibold mb-1">
                {zones[hoveredZone as keyof typeof zones].label}
              </div>
              <div className="text-[#718F94] text-xs mb-2">
                {zones[hoveredZone as keyof typeof zones].description}
              </div>
              <div className="text-[#8BF9F5] text-xs font-medium">
                {zones[hoveredZone as keyof typeof zones].frequency}
              </div>
              {onRegisterClick && (
                <div className="text-[#FFA266] text-xs mt-2">
                  Click to select this register
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Redesigned Legend at Bottom */}
      <div className="ios-glass-dark rounded-xl p-4 mt-4">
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