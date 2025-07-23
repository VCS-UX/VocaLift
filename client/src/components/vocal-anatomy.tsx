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
  const [previousRegister, setPreviousRegister] = useState<string>(currentRegister);
  const [transitionProgress, setTransitionProgress] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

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

  // Register transition effect
  useEffect(() => {
    if (currentRegister !== previousRegister) {
      setIsTransitioning(true);
      setPreviousRegister(currentRegister);
      
      // Smooth transition animation
      let progress = 0;
      const transitionInterval = setInterval(() => {
        progress += 0.05;
        setTransitionProgress(progress);
        
        if (progress >= 1) {
          setIsTransitioning(false);
          setTransitionProgress(0);
          clearInterval(transitionInterval);
        }
      }, 16); // ~60fps
      
      return () => clearInterval(transitionInterval);
    }
  }, [currentRegister, previousRegister]);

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

    // Draw interactive zones with transition animations
    Object.entries(zones).forEach(([key, zone]) => {
      const isActiveZone = zone.register === currentRegister;
      const wasActiveZone = zone.register === previousRegister;
      const isHovered = hoveredZone === key;
      
      // Transition animation effects
      if (isTransitioning && (isActiveZone || wasActiveZone)) {
        const progress = transitionProgress;
        const easeOut = 1 - Math.pow(1 - progress, 3); // Cubic ease-out
        
        // Draw transition wave effect
        for (let i = 0; i < 5; i++) {
          const waveOffset = (progress * 200) + (i * 40);
          const alpha = Math.max(0, 0.8 - (i * 0.15) - progress);
          
          if (alpha > 0) {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = zone.color;
            ctx.lineWidth = 2 - (i * 0.3);
            ctx.setLineDash([10, 10]);
            ctx.strokeRect(
              centerX - headWidth/2 - 10 - waveOffset,
              zone.y,
              headWidth + 20 + (waveOffset * 2),
              zone.height
            );
            ctx.setLineDash([]);
            ctx.restore();
          }
        }
        
        // Expanding circle effect
        if (isActiveZone) {
          const circleRadius = easeOut * 60;
          const circleAlpha = Math.max(0, 0.6 - progress);
          
          ctx.save();
          ctx.globalAlpha = circleAlpha;
          ctx.strokeStyle = zone.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(centerX, zone.y + zone.height/2, circleRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        
        // Particle burst effect
        if (isActiveZone && progress < 0.7) {
          const particleCount = 12;
          for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const distance = progress * 80;
            const particleX = centerX + Math.cos(angle) * distance;
            const particleY = zone.y + zone.height/2 + Math.sin(angle) * distance;
            const particleAlpha = Math.max(0, 0.8 - (progress * 1.5));
            
            ctx.save();
            ctx.globalAlpha = particleAlpha;
            ctx.fillStyle = zone.color;
            ctx.beginPath();
            ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      
      // Regular zone background with animation
      if (isActive && isActiveZone && !isTransitioning) {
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
        
        // Pulsing border with breathing effect
        const breathingScale = Math.sin(animationFrame * Math.PI / 90) * 0.1 + 1;
        ctx.strokeStyle = zone.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = glowIntensity;
        ctx.strokeRect(
          centerX - (headWidth/2 + 10) * breathingScale,
          zone.y,
          (headWidth + 20) * breathingScale,
          zone.height
        );
        ctx.globalAlpha = 1;
      }
      
      // Hover effect with gentle pulse
      if (isHovered) {
        const hoverPulse = Math.sin(animationFrame * Math.PI / 45) * 0.1 + 0.9;
        ctx.fillStyle = zone.color + Math.round(hoverPulse * 50).toString(16);
        ctx.fillRect(centerX - headWidth/2 - 10, zone.y, headWidth + 20, zone.height);
        
        ctx.strokeStyle = zone.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(centerX - headWidth/2 - 10, zone.y, headWidth + 20, zone.height);
        ctx.setLineDash([]);
      }
      
      // Zone label with enhanced styling and transition effects
      ctx.save();
      let labelAlpha = 1;
      let labelScale = 1;
      
      if (isTransitioning && isActiveZone) {
        labelScale = 1 + (transitionProgress * 0.2);
        labelAlpha = 0.7 + (transitionProgress * 0.3);
      }
      
      ctx.globalAlpha = labelAlpha;
      ctx.font = isActiveZone ? `bold ${Math.round(14 * labelScale)}px SF Pro Display` : '13px SF Pro Display';
      ctx.fillStyle = isActiveZone && isActive ? zone.color : 
                     isHovered ? zone.color : 
                     'rgba(243, 246, 246, 0.7)';
      ctx.textAlign = 'right';
      ctx.fillText(zone.label, centerX - headWidth/2 - 15, zone.y + zone.height/2 + 5);
      
      // Frequency range with subtle animation
      ctx.font = '11px SF Pro Display';
      ctx.fillStyle = isActiveZone && isActive ? 
                     `rgba(113, 143, 148, ${0.8 + Math.sin(animationFrame * Math.PI / 180) * 0.2})` :
                     'rgba(113, 143, 148, 0.8)';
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

    landmarks.forEach((landmark, index) => {
      const isLandmarkActive = isActive && landmark.active;
      const wasLandmarkActive = isActive && landmark.active && previousRegister !== currentRegister;
      
      // Transition effects for landmarks
      if (isTransitioning && isLandmarkActive) {
        const progress = transitionProgress;
        const delay = index * 0.1; // Stagger the animations
        const adjustedProgress = Math.max(0, progress - delay);
        
        if (adjustedProgress > 0) {
          // Ripple effect
          const rippleRadius = adjustedProgress * 40;
          const rippleAlpha = Math.max(0, 0.4 - adjustedProgress);
          
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.globalAlpha = rippleAlpha / (i + 1);
            ctx.strokeStyle = '#8BF9F5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, landmark.y, rippleRadius + (i * 10), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          
          // Sparkle particles
          const sparkleCount = 8;
          for (let i = 0; i < sparkleCount; i++) {
            const angle = (i / sparkleCount) * Math.PI * 2 + (animationFrame * Math.PI / 180);
            const sparkleDistance = 15 + (adjustedProgress * 20);
            const sparkleX = centerX + Math.cos(angle) * sparkleDistance;
            const sparkleY = landmark.y + Math.sin(angle) * sparkleDistance;
            const sparkleAlpha = Math.max(0, 0.8 - adjustedProgress);
            
            ctx.save();
            ctx.globalAlpha = sparkleAlpha;
            ctx.fillStyle = '#8BF9F5';
            ctx.beginPath();
            ctx.arc(sparkleX, sparkleY, 1.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      
      // Draw connection line with animation
      if (isLandmarkActive) {
        const lineProgress = isTransitioning ? Math.min(1, transitionProgress * 2) : 1;
        const lineLength = 40 * lineProgress;
        
        ctx.save();
        ctx.strokeStyle = '#8BF9F5';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.lineDashOffset = animationFrame * 0.1; // Animated dash
        ctx.beginPath();
        ctx.moveTo(centerX + headWidth/2 + 20, landmark.y);
        ctx.lineTo(centerX + headWidth/2 + 20 + lineLength, landmark.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      
      // Draw indicator dot with enhanced glow and pulse
      const dotRadius = isLandmarkActive ? 6 : 4;
      const pulseScale = isLandmarkActive ? 
        1 + Math.sin(animationFrame * Math.PI / 60) * 0.3 : 1;
      
      ctx.beginPath();
      ctx.arc(centerX, landmark.y, dotRadius * pulseScale, 0, Math.PI * 2);
      
      if (isLandmarkActive) {
        ctx.save();
        ctx.shadowColor = '#8BF9F5';
        ctx.shadowBlur = 15 * pulseScale;
        ctx.fillStyle = '#8BF9F5';
        ctx.fill();
        ctx.restore();
        
        // Inner bright core
        ctx.beginPath();
        ctx.arc(centerX, landmark.y, (dotRadius * pulseScale) * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.8;
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = 'rgba(113, 143, 148, 0.5)';
        ctx.fill();
      }
      
      // Label with enhanced styling and typewriter effect during transitions
      if (isLandmarkActive) {
        const labelText = landmark.name;
        const displayText = isTransitioning ? 
          labelText.substring(0, Math.floor(transitionProgress * labelText.length)) : 
          labelText;
        
        ctx.save();
        ctx.shadowColor = '#8BF9F5';
        ctx.shadowBlur = 5;
        ctx.fillStyle = '#8BF9F5';
        ctx.font = 'bold 11px SF Pro Display';
        ctx.textAlign = 'left';
        ctx.fillText(displayText, centerX + headWidth/2 + 65, landmark.y + 4);
        ctx.restore();
      }
    });

    // Draw frequency indicator with enhanced visuals and transitions
    if (isActive && pitch > 0) {
      const freqY = mapPitchToY(pitch, headTop, canvas.height - 20);
      
      // Animated frequency trail effect
      const trailLength = 10;
      for (let i = 0; i < trailLength; i++) {
        const alpha = Math.max(0, 0.8 - (i * 0.08));
        const offset = i * 2;
        
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#FFA266';
        ctx.lineWidth = Math.max(1, 3 - (i * 0.2));
        ctx.beginPath();
        ctx.moveTo(20, freqY + offset);
        ctx.lineTo(canvas.width - 20, freqY + offset);
        ctx.stroke();
        ctx.restore();
      }
      
      // Main frequency line with gradient and pulse
      const lineGradient = ctx.createLinearGradient(20, freqY, canvas.width - 20, freqY);
      lineGradient.addColorStop(0, 'transparent');
      lineGradient.addColorStop(0.1, '#FFA266');
      lineGradient.addColorStop(0.5, isTransitioning ? '#8BF9F5' : '#FFA266');
      lineGradient.addColorStop(0.9, '#FFA266');
      lineGradient.addColorStop(1, 'transparent');
      
      const pulseWidth = isTransitioning ? 
        3 + Math.sin(animationFrame * Math.PI / 30) * 2 : 
        2 + Math.sin(animationFrame * Math.PI / 90) * 0.5;
      
      ctx.strokeStyle = lineGradient;
      ctx.lineWidth = pulseWidth;
      ctx.beginPath();
      ctx.moveTo(20, freqY);
      ctx.lineTo(canvas.width - 20, freqY);
      ctx.stroke();
      
      // Frequency particles
      if (isTransitioning) {
        const particleCount = 6;
        for (let i = 0; i < particleCount; i++) {
          const particleX = 20 + (i * (canvas.width - 40) / particleCount) + 
                           Math.sin(animationFrame * Math.PI / 45 + i) * 10;
          const particleAlpha = Math.max(0, 0.8 - Math.abs(particleX - centerX) / centerX);
          
          ctx.save();
          ctx.globalAlpha = particleAlpha;
          ctx.fillStyle = '#FFA266';
          ctx.beginPath();
          ctx.arc(particleX, freqY, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      
      // Enhanced frequency label with glow effect
      const labelBgWidth = 90;
      const labelBgHeight = 30;
      
      // Glowing background
      ctx.save();
      ctx.shadowColor = '#FFA266';
      ctx.shadowBlur = isTransitioning ? 20 : 10;
      ctx.fillStyle = isTransitioning ? 
        'rgba(255, 162, 102, 0.4)' : 
        'rgba(255, 162, 102, 0.2)';
      ctx.fillRect(15, freqY - 22, labelBgWidth, labelBgHeight);
      ctx.restore();
      
      // Frequency text with enhanced styling
      ctx.save();
      ctx.shadowColor = '#FFA266';
      ctx.shadowBlur = 5;
      ctx.fillStyle = isTransitioning ? '#ffffff' : '#FFA266';
      ctx.font = isTransitioning ? 
        'bold 16px SF Pro Display' : 
        'bold 14px SF Pro Display';
      ctx.textAlign = 'left';
      ctx.fillText(`${Math.round(pitch)}Hz`, 25, freqY - 1);
      ctx.restore();
      
      // Register transition indicator
      if (isTransitioning) {
        ctx.save();
        ctx.fillStyle = 'rgba(139, 249, 245, 0.8)';
        ctx.font = '10px SF Pro Display';
        ctx.textAlign = 'left';
        ctx.fillText('TRANSITIONING', 25, freqY + 15);
        ctx.restore();
      }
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
    <div className="w-full flex flex-col items-center">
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
      <div className="ios-glass-dark rounded-xl p-4 mt-4 w-full max-w-[400px]">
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
        
        {/* Active Register Indicator with Transition Status */}
        {isActive && (
          <div className="mt-3 pt-3 border-t border-[#F3F6F6]/10">
            <div className="flex items-center justify-center space-x-2">
              <motion.div 
                className="w-2 h-2 rounded-full bg-[#8BF9F5]"
                animate={{
                  scale: isTransitioning ? [1, 1.5, 1] : 1,
                  opacity: isTransitioning ? [0.7, 1, 0.7] : 1
                }}
                transition={{
                  duration: isTransitioning ? 0.6 : 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <span className="text-[#8BF9F5] text-sm font-medium">
                {isTransitioning ? 
                  `Transitioning to: ${currentRegister}` : 
                  `Currently detecting: ${currentRegister}`}
              </span>
            </div>
            
            {/* Transition Progress Bar */}
            <AnimatePresence>
              {isTransitioning && (
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: transitionProgress }}
                  exit={{ opacity: 0 }}
                  className="mt-2 h-1 bg-gradient-to-r from-[#8BF9F5] to-[#EF476F] rounded-full"
                  style={{ transformOrigin: 'left' }}
                />
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}