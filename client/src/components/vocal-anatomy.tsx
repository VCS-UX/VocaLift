import { useMemo } from 'react';

interface VocalAnatomyProps {
  currentRegister?: string;
  pitch?: number;
  isActive?: boolean;
}

const floorColors: Record<string, string> = {
  'Vocal Fry': '#FF4444',
  'Chest': '#FF8B3D',
  'Chest-Mix': '#FFAB5E',
  'Mixed': '#FFD700',
  'Mix-Head': '#89DFD8',
  'Head': '#4ECDC4',
  'Whistle': '#A855F7',
};

const registerZones = [
  { id: 'whistle', register: 'Whistle', label: 'Whistle', color: '#A855F7', yStart: 38, yEnd: 65 },
  { id: 'head', register: 'Head', label: 'Head Voice', color: '#4ECDC4', yStart: 65, yEnd: 120 },
  { id: 'mixHead', register: 'Mix-Head', label: 'Passaggio', color: '#89DFD8', yStart: 120, yEnd: 145 },
  { id: 'mixed', register: 'Mixed', label: 'Mixed Voice', color: '#FFD700', yStart: 145, yEnd: 205 },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Passaggio', color: '#FFAB5E', yStart: 205, yEnd: 230 },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', color: '#FF8B3D', yStart: 230, yEnd: 410 },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', color: '#FF4444', yStart: 205, yEnd: 235 },
];

const anatomicalLandmarks = [
  { name: 'Crown', y: 45, x: 200, side: 'right' as const },
  { name: 'Frontal Sinus', y: 78, x: 200, side: 'right' as const },
  { name: 'Nasal Cavity', y: 115, x: 200, side: 'right' as const },
  { name: 'Soft Palate', y: 138, x: 200, side: 'left' as const },
  { name: 'Pharynx', y: 170, x: 200, side: 'left' as const },
  { name: 'Epiglottis', y: 195, x: 200, side: 'right' as const },
  { name: 'Larynx', y: 215, x: 200, side: 'left' as const },
  { name: 'Vocal Folds', y: 228, x: 200, side: 'right' as const },
  { name: 'Trachea', y: 265, x: 200, side: 'left' as const },
  { name: 'Bronchi', y: 305, x: 200, side: 'right' as const },
  { name: 'Lungs', y: 350, x: 200, side: 'left' as const },
];

const TORSO = `
  M 200 38
  C 215 38, 230 42, 242 50
  C 254 58, 262 72, 264 88
  C 266 100, 264 112, 258 122
  C 254 128, 248 132, 242 136
  C 236 140, 230 143, 226 146
  C 222 150, 220 152, 218 155
  C 215 160, 214 164, 214 168
  L 214 178
  C 214 184, 214 190, 215 196
  C 216 200, 218 204, 220 208
  C 224 214, 230 220, 240 228
  C 258 240, 278 250, 298 260
  C 312 268, 322 276, 330 286
  C 336 294, 340 304, 342 316
  C 344 328, 344 340, 344 360
  L 344 430
  L 56 430
  L 56 360
  C 56 340, 56 328, 58 316
  C 60 304, 64 294, 70 286
  C 78 276, 88 268, 102 260
  C 122 250, 142 240, 160 228
  C 170 220, 176 214, 180 208
  C 182 204, 184 200, 185 196
  C 186 190, 186 184, 186 178
  L 186 168
  C 186 164, 185 160, 182 155
  C 180 152, 178 150, 174 146
  C 170 143, 164 140, 158 136
  C 152 132, 146 128, 142 122
  C 136 112, 134 100, 136 88
  C 138 72, 146 58, 158 50
  C 170 42, 185 38, 200 38 Z
`;

export function VocalAnatomy({ currentRegister = 'Chest', pitch = 0, isActive = false }: VocalAnatomyProps) {

  const activeZones = useMemo(() => {
    return registerZones.filter(z => {
      if (z.register === currentRegister) return true;
      if (currentRegister === 'Chest-Mix' && (z.register === 'Chest' || z.register === 'Mixed' || z.register === 'Chest-Mix')) return true;
      if (currentRegister === 'Mix-Head' && (z.register === 'Mixed' || z.register === 'Head' || z.register === 'Mix-Head')) return true;
      return false;
    });
  }, [currentRegister]);

  const pitchY = useMemo(() => {
    if (pitch <= 0) return null;
    const normalized = Math.max(0, Math.min(1, (pitch - 80) / (1200 - 80)));
    return 410 - (normalized * 370);
  }, [pitch]);

  const activeColor = floorColors[currentRegister] || '#8BF9F5';

  return (
    <div className="w-full" role="img" aria-label={`Vocal resonance map showing ${isActive ? `active ${currentRegister} register` : 'vocal registers on a human torso'}`}>
      <div className="relative mb-4">
        <svg
          viewBox="0 0 400 460"
          className="w-full h-auto"
          style={{ maxWidth: '400px', margin: '0 auto', display: 'block' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="skinFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(140, 160, 180, 0.15)" />
              <stop offset="50%" stopColor="rgba(120, 140, 160, 0.1)" />
              <stop offset="100%" stopColor="rgba(100, 120, 140, 0.06)" />
            </linearGradient>
            <linearGradient id="outlineGrad" x1="0.3" y1="0" x2="0.7" y2="1">
              <stop offset="0%" stopColor="rgba(139, 249, 245, 0.7)" />
              <stop offset="50%" stopColor="rgba(139, 249, 245, 0.45)" />
              <stop offset="100%" stopColor="rgba(139, 249, 245, 0.2)" />
            </linearGradient>
            <radialGradient id="headGlow" cx="50%" cy="35%" r="45%">
              <stop offset="0%" stopColor="rgba(139, 249, 245, 0.08)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            <radialGradient id="chestGlow" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="rgba(139, 249, 245, 0.05)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            <filter id="zoneglow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="softglow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="outerGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <clipPath id="bodyClip"><path d={TORSO} /></clipPath>
          </defs>

          <path d={TORSO} fill="url(#skinFill)" filter="url(#outerGlow)" />

          <g clipPath="url(#bodyClip)">
            {isActive && activeZones.map(zone => (
              <g key={zone.id}>
                <rect
                  x="50" y={zone.yStart}
                  width="300" height={zone.yEnd - zone.yStart}
                  fill={zone.color}
                  opacity={zone.register === currentRegister ? 0.22 : 0.08}
                  filter="url(#zoneglow)"
                  className={zone.register === currentRegister ? 'animate-zone-pulse' : ''}
                />
                {zone.register === currentRegister && (
                  <>
                    <line x1="50" y1={zone.yStart} x2="350" y2={zone.yStart} stroke={zone.color} strokeWidth="0.8" opacity="0.4" />
                    <line x1="50" y1={zone.yEnd} x2="350" y2={zone.yEnd} stroke={zone.color} strokeWidth="0.8" opacity="0.4" />
                  </>
                )}
              </g>
            ))}

            {!isActive && registerZones.filter(z => z.register !== 'Vocal Fry' && z.register !== 'Chest-Mix' && z.register !== 'Mix-Head').map(zone => (
              <rect
                key={zone.id + '-idle'}
                x="50" y={zone.yStart}
                width="300" height={zone.yEnd - zone.yStart}
                fill={zone.color}
                opacity={0.06}
              />
            ))}

            <ellipse cx="200" cy="80" rx="45" ry="35" fill="url(#headGlow)" />
            <ellipse cx="200" cy="340" rx="80" ry="70" fill="url(#chestGlow)" />
          </g>

          <path d={TORSO} fill="none" stroke="url(#outlineGrad)" strokeWidth="2" strokeLinejoin="round" />

          <g opacity="0.45" stroke="rgba(139,249,245,1)" fill="none">
            <ellipse cx="188" cy="92" rx="7" ry="8" strokeWidth="0.8" />
            <ellipse cx="212" cy="92" rx="7" ry="8" strokeWidth="0.8" />
            <circle cx="188" cy="92" r="2.5" fill="rgba(139,249,245,0.1)" stroke="none" />
            <circle cx="212" cy="92" r="2.5" fill="rgba(139,249,245,0.1)" stroke="none" />
          </g>

          <g opacity="0.3" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 194 72 Q 190 72, 187 74 Q 183 76, 182 80" strokeWidth="0.6" />
            <path d="M 206 72 Q 210 72, 213 74 Q 217 76, 218 80" strokeWidth="0.6" />
          </g>

          <g opacity="0.35" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 196 108 L 197 116 L 200 108 L 203 116 L 204 108" strokeWidth="0.7" />
            <ellipse cx="200" cy="111" rx="4" ry="6" strokeWidth="0.5" strokeDasharray="1.5,1.5" />
          </g>

          <g opacity="0.3" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 193 128 Q 200 133, 207 128" strokeWidth="0.7" />
          </g>

          <g opacity="0.3" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <ellipse cx="187" cy="72" rx="12" ry="5" strokeDasharray="2,2" />
            <ellipse cx="213" cy="72" rx="12" ry="5" strokeDasharray="2,2" />
          </g>

          <g opacity="0.25" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 194 108 L 194 115 Q 194 120, 197 120 L 203 120 Q 206 120, 206 115 L 206 108" />
            <line x1="200" y1="108" x2="200" y2="120" strokeWidth="0.4" />
          </g>

          <g opacity="0.28" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 192 130 Q 188 136, 188 145 Q 188 155, 194 162" />
            <path d="M 208 130 Q 212 136, 212 145 Q 212 155, 206 162" />
            <ellipse cx="200" cy="148" rx="12" ry="15" strokeWidth="0.5" strokeDasharray="2,2.5" />
          </g>

          <g opacity="0.3" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 194 165 Q 190 174, 190 185 Q 190 198, 200 205" />
            <path d="M 206 165 Q 210 174, 210 185 Q 210 198, 200 205" />
            <ellipse cx="200" cy="185" rx="10" ry="18" strokeWidth="0.4" strokeDasharray="2,3" />
          </g>

          <g opacity="0.4" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 192 210 Q 192 215, 192 218 Q 192 224, 200 224 Q 208 224, 208 218 Q 208 215, 208 210" strokeWidth="0.8" />
            <path d="M 195 218 Q 200 222, 205 218" strokeWidth="0.6" />
            <line x1="200" y1="213" x2="200" y2="220" strokeWidth="0.4" strokeDasharray="1,1.5" />
          </g>

          <g opacity="0.4" stroke="rgba(139,249,245,1)" fill="none">
            <ellipse cx="200" cy="228" rx="6" ry="3" strokeWidth="0.8" />
            <line x1="194" y1="228" x2="196" y2="224" strokeWidth="0.6" />
            <line x1="206" y1="228" x2="204" y2="224" strokeWidth="0.6" />
            <path d="M 195 231 Q 200 234, 205 231" strokeWidth="0.5" />
          </g>

          <g opacity="0.25" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <line x1="200" y1="236" x2="200" y2="295" strokeDasharray="3,2.5" />
            <line x1="197" y1="240" x2="197" y2="290" strokeWidth="0.35" strokeDasharray="2,3.5" />
            <line x1="203" y1="240" x2="203" y2="290" strokeWidth="0.35" strokeDasharray="2,3.5" />
          </g>

          <g opacity="0.25" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 200 295 Q 182 302, 165 315 Q 148 330, 135 355" />
            <path d="M 200 295 Q 218 302, 235 315 Q 252 330, 265 355" />
          </g>

          <g opacity="0.18" fill="rgba(139,249,245,0.04)" stroke="rgba(139,249,245,1)" strokeWidth="0.5">
            <ellipse cx="155" cy="345" rx="48" ry="62" />
            <ellipse cx="245" cy="345" rx="48" ry="62" />
          </g>

          <g opacity="0.15" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.4">
            <path d="M 130 310 Q 155 298, 185 303 Q 200 306, 215 303 Q 245 298, 270 310" />
            <path d="M 120 335 Q 150 318, 185 324 Q 200 327, 215 324 Q 250 318, 280 335" />
            <path d="M 115 360 Q 148 342, 185 348 Q 200 351, 215 348 Q 252 342, 285 360" />
            <path d="M 112 385 Q 148 368, 185 373 Q 200 376, 215 373 Q 252 368, 288 385" />
          </g>

          <g opacity="0.12" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.3">
            <line x1="183" y1="260" x2="177" y2="420" />
            <line x1="217" y1="260" x2="223" y2="420" />
          </g>

          <g opacity="0.2" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.5">
            <path d="M 168 264 Q 165 270, 165 278 Q 165 284, 170 288" />
            <path d="M 232 264 Q 235 270, 235 278 Q 235 284, 230 288" />
          </g>

          {isActive && pitchY !== null && (
            <g>
              <line x1="50" y1={pitchY} x2="350" y2={pitchY} stroke={activeColor} strokeWidth="1.2" strokeDasharray="6,4" opacity="0.5" />
              <rect x="350" y={pitchY - 10} width="48" height="20" rx="6" fill={activeColor} opacity="0.15" />
              <text x="374" y={pitchY + 4} textAnchor="middle" fill={activeColor} fontSize="9.5" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">{Math.round(pitch)}Hz</text>
            </g>
          )}

          {anatomicalLandmarks.map((lm) => {
            const isLmActive = isActive && (
              (lm.name === 'Crown' && (currentRegister === 'Whistle' || currentRegister === 'Head')) ||
              (lm.name === 'Frontal Sinus' && (currentRegister === 'Head' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Nasal Cavity' && (currentRegister === 'Head' || currentRegister === 'Mixed' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Soft Palate' && (currentRegister === 'Mixed' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Pharynx' && (currentRegister === 'Mixed' || currentRegister === 'Chest-Mix')) ||
              (lm.name === 'Epiglottis' && (currentRegister === 'Mixed' || currentRegister === 'Chest-Mix')) ||
              (lm.name === 'Larynx' && currentRegister !== 'Whistle') ||
              (lm.name === 'Vocal Folds' && (currentRegister === 'Vocal Fry' || currentRegister === 'Chest' || currentRegister === 'Chest-Mix')) ||
              (lm.name === 'Trachea' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (lm.name === 'Bronchi' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (lm.name === 'Lungs' && currentRegister === 'Chest')
            );

            const dx = lm.side === 'right' ? 55 : -55;
            const color = isLmActive ? activeColor : 'rgba(139,249,245,0.5)';
            const labelOpacity = isLmActive ? 0.9 : 0.4;

            return (
              <g key={lm.name} filter={isLmActive ? "url(#softglow)" : undefined}>
                <circle cx={lm.x} cy={lm.y} r={isLmActive ? 3.5 : 2} fill={color} opacity={isLmActive ? 0.9 : 0.35} />
                {isLmActive && (
                  <circle cx={lm.x} cy={lm.y} r="7" fill="none" stroke={activeColor} strokeWidth="0.7" opacity="0.3" className="animate-breathe" />
                )}
                <line x1={lm.x} y1={lm.y} x2={lm.x + dx * 0.5} y2={lm.y} stroke={color} strokeWidth="0.5" opacity={isLmActive ? 0.4 : 0.2} />
                <text x={lm.x + dx} y={lm.y + 3.5} textAnchor={lm.side === 'right' ? 'start' : 'end'} fill={color} fontSize="8" fontWeight={isLmActive ? '600' : '400'} fontFamily="Inter, system-ui, sans-serif" opacity={labelOpacity}>{lm.name}</text>
              </g>
            );
          })}

          {registerZones
            .filter(z => z.register !== 'Vocal Fry' && z.register !== 'Chest-Mix' && z.register !== 'Mix-Head')
            .map(zone => {
              const isZoneActive = isActive && activeZones.some(az => az.id === zone.id);
              const midY = (zone.yStart + zone.yEnd) / 2;
              return (
                <g key={zone.id + '-label'}>
                  <line x1="38" y1={midY} x2="50" y2={midY} stroke={isZoneActive ? zone.color : 'rgba(139,249,245,0.2)'} strokeWidth="0.8" />
                  <circle cx="34" cy={midY} r="3" fill={isZoneActive ? zone.color : 'rgba(139,249,245,0.15)'} />
                  <text x="28" y={midY + 3} textAnchor="end" fill={isZoneActive ? zone.color : '#9CA3AF'} fontSize="8" fontWeight={isZoneActive ? '600' : '400'} fontFamily="Inter, system-ui, sans-serif">{zone.label}</text>
                </g>
              );
          })}

          {!isActive && (
            <g opacity="0.2">
              <line x1="200" y1="38" x2="200" y2="430" stroke="rgba(139,249,245,1)" strokeWidth="0.4" strokeDasharray="4,8" />
            </g>
          )}
        </svg>
      </div>

      <div className="ios-glass-dark rounded-xl p-4" role="list" aria-label="Vocal register legend">
        <h4 className="sf-pro-display font-semibold text-[var(--brand-text)] mb-3 text-center text-sm">Resonance Zones</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Chest Voice', color: '#FF8B3D', desc: 'Lungs & chest cavity' },
            { name: 'Mixed Voice', color: '#FFD700', desc: 'Pharynx & soft palate' },
            { name: 'Head Voice', color: '#4ECDC4', desc: 'Sinuses & cranium' },
            { name: 'Whistle', color: '#A855F7', desc: 'Crown resonance' },
          ].map(item => (
            <div key={item.name} className="flex items-center space-x-2.5 p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }} role="listitem">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}50` }} aria-hidden="true" />
              <div>
                <div className="text-[var(--brand-text)] font-medium text-xs">{item.name}</div>
                <div className="text-[var(--brand-text-secondary)] text-[10px]">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
        {isActive && (
          <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center justify-center space-x-2" role="status" aria-live="polite">
              <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ backgroundColor: activeColor, boxShadow: `0 0 8px ${activeColor}60` }} aria-hidden="true" />
              <span className="text-xs font-medium" style={{ color: activeColor }}>Detecting: {currentRegister}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
