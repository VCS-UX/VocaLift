interface AudioFeatures {
  pitch: number;
  register: string;
  stability: number;
  intensity: string;
  spectralData: Float32Array;
  timbre: {
    brightness: number;
    roughness: number;
    warmth: number;
  };
}

interface SynestheticParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  type: 'smooth' | 'sharp' | 'flowing' | 'explosive';
  opacity: number;
}

interface SynestheticVisualization {
  particles: SynestheticParticle[];
  colorPalette: string[];
  waveform: {
    points: Array<{ x: number; y: number }>;
    color: string;
    thickness: number;
  };
  backgroundGradient: {
    colors: string[];
    direction: number;
  };
  texture: {
    type: 'smooth' | 'rough' | 'crystalline' | 'organic';
    intensity: number;
  };
}

export class SynestheticEngine {
  private particles: SynestheticParticle[] = [];
  private colorHistory: string[] = [];
  private intensityHistory: number[] = [];
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;

  constructor(canvas?: HTMLCanvasElement) {
    if (canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
    }
  }

  processAudio(features: AudioFeatures): void {
    // Generate synesthetic response based on audio features
    this.generateParticles(features);
    this.updateColorPalette(features);
    this.updateTexture(features);
  }

  private generateParticles(features: AudioFeatures): void {
    const { pitch, intensity, timbre, stability } = features;
    
    // Map pitch to color (synesthetic color mapping)
    const color = this.pitchToColor(pitch);
    
    // Map intensity to particle count and size
    const particleCount = this.intensityToParticleCount(intensity);
    const baseSize = this.intensityToSize(intensity);
    
    // Map timbre to particle type and behavior
    const particleType = this.timbreToParticleType(timbre);
    
    // Map stability to particle coherence
    const coherence = stability / 100;
    
    for (let i = 0; i < particleCount; i++) {
      const particle: SynestheticParticle = {
        x: Math.random() * (this.canvas?.width || 800),
        y: Math.random() * (this.canvas?.height || 600),
        vx: (Math.random() - 0.5) * 8 * (1 - coherence),
        vy: (Math.random() - 0.5) * 8 * (1 - coherence),
        color: this.varyColor(color, timbre.roughness),
        size: baseSize + Math.random() * baseSize,
        life: 1.0,
        type: particleType,
        opacity: 0.8 + Math.random() * 0.2,
      };
      
      this.particles.push(particle);
    }
    
    // Limit total particles for performance
    if (this.particles.length > 200) {
      this.particles = this.particles.slice(-200);
    }
  }

  private pitchToColor(pitch: number): string {
    // Synesthetic mapping: pitch to hue
    // Lower pitches = warmer colors (reds, oranges)
    // Higher pitches = cooler colors (blues, purples)
    
    const minPitch = 80;   // Approximate lowest vocal pitch
    const maxPitch = 1200; // Approximate highest vocal pitch
    
    const normalizedPitch = Math.max(0, Math.min(1, (pitch - minPitch) / (maxPitch - minPitch)));
    
    // Map to hue: 0° (red) to 270° (purple)
    const hue = normalizedPitch * 270;
    
    // Adjust saturation and lightness based on pitch characteristics
    const saturation = 60 + normalizedPitch * 40; // 60-100%
    const lightness = 50 + normalizedPitch * 20;  // 50-70%
    
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }

  private intensityToParticleCount(intensity: string): number {
    switch (intensity) {
      case 'Low': return 2 + Math.random() * 3;
      case 'Medium': return 5 + Math.random() * 5;
      case 'High': return 10 + Math.random() * 10;
      default: return 5;
    }
  }

  private intensityToSize(intensity: string): number {
    switch (intensity) {
      case 'Low': return 4;
      case 'Medium': return 8;
      case 'High': return 12;
      default: return 8;
    }
  }

  private timbreToParticleType(timbre: AudioFeatures['timbre']): SynestheticParticle['type'] {
    if (timbre.roughness > 0.7) return 'sharp';
    if (timbre.brightness > 0.7) return 'explosive';
    if (timbre.warmth > 0.7) return 'flowing';
    return 'smooth';
  }

  private varyColor(baseColor: string, roughness: number): string {
    // Parse HSL color
    const hslMatch = baseColor.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (!hslMatch) return baseColor;
    
    const [, h, s, l] = hslMatch.map(Number);
    
    // Vary hue based on roughness
    const hueVariation = roughness * 60; // ±30 degrees
    const newHue = (h + (Math.random() - 0.5) * hueVariation + 360) % 360;
    
    // Vary saturation and lightness slightly
    const newSaturation = Math.max(20, Math.min(100, s + (Math.random() - 0.5) * 20));
    const newLightness = Math.max(20, Math.min(80, l + (Math.random() - 0.5) * 20));
    
    return `hsl(${newHue}, ${newSaturation}%, ${newLightness}%)`;
  }

  private updateColorPalette(features: AudioFeatures): void {
    const color = this.pitchToColor(features.pitch);
    this.colorHistory.push(color);
    
    // Keep only recent colors
    if (this.colorHistory.length > 10) {
      this.colorHistory.shift();
    }
  }

  private updateTexture(features: AudioFeatures): void {
    const intensity = features.intensity === 'High' ? 1 : features.intensity === 'Medium' ? 0.5 : 0.2;
    this.intensityHistory.push(intensity);
    
    // Keep only recent intensities
    if (this.intensityHistory.length > 20) {
      this.intensityHistory.shift();
    }
  }

  updateParticles(): void {
    this.particles = this.particles.map(particle => ({
      ...particle,
      x: particle.x + particle.vx,
      y: particle.y + particle.vy,
      life: particle.life - 0.02,
      opacity: particle.opacity * particle.life,
    })).filter(particle => particle.life > 0);
  }

  render(canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    if (this.colorHistory.length > 0) {
      const recentColors = this.colorHistory.slice(-3);
      recentColors.forEach((color, index) => {
        gradient.addColorStop(index / (recentColors.length - 1), color + '20');
      });
    } else {
      gradient.addColorStop(0, 'rgba(0, 210, 255, 0.1)');
      gradient.addColorStop(1, 'rgba(139, 92, 246, 0.1)');
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Render particles
    this.particles.forEach(particle => {
      ctx.save();
      ctx.globalAlpha = particle.opacity;
      ctx.fillStyle = particle.color;
      
      switch (particle.type) {
        case 'smooth':
          this.drawSmoothParticle(ctx, particle);
          break;
        case 'sharp':
          this.drawSharpParticle(ctx, particle);
          break;
        case 'flowing':
          this.drawFlowingParticle(ctx, particle);
          break;
        case 'explosive':
          this.drawExplosiveParticle(ctx, particle);
          break;
      }
      
      ctx.restore();
    });

    // Draw waveform if intensity history is available
    if (this.intensityHistory.length > 1) {
      this.drawWaveform(ctx, canvas);
    }
  }

  private drawSmoothParticle(ctx: CanvasRenderingContext2D, particle: SynestheticParticle): void {
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawSharpParticle(ctx: CanvasRenderingContext2D, particle: SynestheticParticle): void {
    const spikes = 6;
    const outerRadius = particle.size;
    const innerRadius = particle.size * 0.5;
    
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const angle = (i * Math.PI) / spikes;
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = particle.x + Math.cos(angle) * radius;
      const y = particle.y + Math.sin(angle) * radius;
      
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  private drawFlowingParticle(ctx: CanvasRenderingContext2D, particle: SynestheticParticle): void {
    const time = Date.now() * 0.001;
    const waveOffset = Math.sin(time + particle.x * 0.01) * 5;
    
    ctx.save();
    ctx.translate(particle.x, particle.y + waveOffset);
    ctx.scale(1, 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawExplosiveParticle(ctx: CanvasRenderingContext2D, particle: SynestheticParticle): void {
    const rays = 8;
    const time = Date.now() * 0.001;
    
    for (let i = 0; i < rays; i++) {
      const angle = (i * Math.PI * 2) / rays;
      const length = particle.size * (1 + Math.sin(time * 3) * 0.3);
      
      ctx.beginPath();
      ctx.moveTo(particle.x, particle.y);
      ctx.lineTo(
        particle.x + Math.cos(angle) * length,
        particle.y + Math.sin(angle) * length
      );
      ctx.strokeStyle = particle.color;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  private drawWaveform(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    if (this.intensityHistory.length < 2) return;
    
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    const stepX = canvas.width / (this.intensityHistory.length - 1);
    
    this.intensityHistory.forEach((intensity, index) => {
      const x = index * stepX;
      const y = canvas.height / 2 + (intensity - 0.5) * 100;
      
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    
    ctx.stroke();
  }

  getCurrentVisualization(): SynestheticVisualization {
    return {
      particles: [...this.particles],
      colorPalette: [...this.colorHistory],
      waveform: {
        points: this.intensityHistory.map((intensity, index) => ({
          x: index,
          y: intensity,
        })),
        color: 'hsl(195, 100%, 50%)',
        thickness: 2,
      },
      backgroundGradient: {
        colors: this.colorHistory.slice(-3),
        direction: 45,
      },
      texture: {
        type: this.getTextureType(),
        intensity: this.getAverageIntensity(),
      },
    };
  }

  private getTextureType(): 'smooth' | 'rough' | 'crystalline' | 'organic' {
    const smoothParticles = this.particles.filter(p => p.type === 'smooth').length;
    const sharpParticles = this.particles.filter(p => p.type === 'sharp').length;
    const flowingParticles = this.particles.filter(p => p.type === 'flowing').length;
    const explosiveParticles = this.particles.filter(p => p.type === 'explosive').length;
    
    const max = Math.max(smoothParticles, sharpParticles, flowingParticles, explosiveParticles);
    
    if (max === smoothParticles) return 'smooth';
    if (max === sharpParticles) return 'crystalline';
    if (max === flowingParticles) return 'organic';
    return 'rough';
  }

  private getAverageIntensity(): number {
    if (this.intensityHistory.length === 0) return 0;
    return this.intensityHistory.reduce((sum, intensity) => sum + intensity, 0) / this.intensityHistory.length;
  }

  cleanup(): void {
    this.particles = [];
    this.colorHistory = [];
    this.intensityHistory = [];
  }
}
