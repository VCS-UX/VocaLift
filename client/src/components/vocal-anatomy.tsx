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
  { id: 'whistle', register: 'Whistle', label: 'Whistle', color: '#A855F7', yStart: 25, yEnd: 55 },
  { id: 'head', register: 'Head', label: 'Head Voice', color: '#4ECDC4', yStart: 55, yEnd: 100 },
  { id: 'mixHead', register: 'Mix-Head', label: 'Passaggio', color: '#89DFD8', yStart: 100, yEnd: 125 },
  { id: 'mixed', register: 'Mixed', label: 'Mixed Voice', color: '#FFD700', yStart: 125, yEnd: 168 },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Passaggio', color: '#FFAB5E', yStart: 168, yEnd: 195 },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', color: '#FF8B3D', yStart: 195, yEnd: 440 },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', color: '#FF4444', yStart: 168, yEnd: 198 },
];

const anatomicalLandmarks = [
  { name: 'Crown', y: 35, x: 200, side: 'right' as const },
  { name: 'Frontal Sinus', y: 62, x: 200, side: 'right' as const },
  { name: 'Nasal Cavity', y: 92, x: 200, side: 'right' as const },
  { name: 'Soft Palate', y: 115, x: 200, side: 'left' as const },
  { name: 'Pharynx', y: 138, x: 200, side: 'left' as const },
  { name: 'Epiglottis', y: 158, x: 200, side: 'right' as const },
  { name: 'Larynx', y: 178, x: 200, side: 'left' as const },
  { name: 'Vocal Folds', y: 190, x: 200, side: 'right' as const },
  { name: 'Trachea', y: 228, x: 200, side: 'left' as const },
  { name: 'Bronchi', y: 268, x: 200, side: 'right' as const },
  { name: 'Lungs', y: 320, x: 200, side: 'left' as const },
];

const TORSO = `
  M 200 25
  C 225 25, 258 40, 270 60
  C 282 78, 282 98, 275 112
  C 268 124, 255 132, 242 137
  C 234 141, 230 143, 226 147
  C 222 152, 220 158, 222 164
  C 224 172, 234 180, 250 188
  C 274 202, 304 218, 322 234
  C 336 246, 344 262, 346 284
  C 348 300, 348 318, 348 340
  L 348 440
  L 52 440
  L 52 340
  C 52 318, 52 300, 54 284
  C 56 262, 64 246, 78 234
  C 96 218, 126 202, 150 188
  C 166 180, 176 172, 178 164
  C 180 158, 178 152, 174 147
  C 170 143, 166 141, 158 137
  C 145 132, 132 124, 125 112
  C 118 98, 118 78, 130 60
  C 142 40, 175 25, 200 25 Z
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
    return 440 - (normalized * 415);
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
            <radialGradient id="headGlow" cx="50%" cy="30%" r="40%">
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

            <ellipse cx="200" cy="65" rx="50" ry="35" fill="url(#headGlow)" />
            <ellipse cx="200" cy="320" rx="80" ry="70" fill="url(#chestGlow)" />
          </g>

          <path d={TORSO} fill="none" stroke="url(#outlineGrad)" strokeWidth="2" strokeLinejoin="round" />

          <g opacity="0.4" stroke="rgba(139,249,245,1)" fill="none">
            <ellipse cx="186" cy="76" rx="8" ry="6" strokeWidth="0.8" />
            <ellipse cx="214" cy="76" rx="8" ry="6" strokeWidth="0.8" />
            <circle cx="186" cy="76" r="2.5" fill="rgba(139,249,245,0.08)" stroke="none" />
            <circle cx="214" cy="76" r="2.5" fill="rgba(139,249,245,0.08)" stroke="none" />
          </g>

          <g opacity="0.28" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 192 65 Q 187 64, 183 66 Q 179 68, 178 72" strokeWidth="0.6" />
            <path d="M 208 65 Q 213 64, 217 66 Q 221 68, 222 72" strokeWidth="0.6" />
          </g>

          <g opacity="0.32" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 196 92 L 197 100 L 200 93 L 203 100 L 204 92" strokeWidth="0.7" />
            <ellipse cx="200" cy="96" rx="5" ry="6" strokeWidth="0.5" strokeDasharray="1.5,1.5" />
          </g>

          <g opacity="0.28" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 193 110 Q 200 115, 207 110" strokeWidth="0.7" />
          </g>

          <g opacity="0.28" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <ellipse cx="185" cy="62" rx="13" ry="5" strokeDasharray="2,2" />
            <ellipse cx="215" cy="62" rx="13" ry="5" strokeDasharray="2,2" />
          </g>

          <g opacity="0.22" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 194 92 L 194 100 Q 194 106, 197 106 L 203 106 Q 206 106, 206 100 L 206 92" />
            <line x1="200" y1="92" x2="200" y2="106" strokeWidth="0.4" />
          </g>

          <g opacity="0.25" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 192 115 Q 188 120, 188 130 Q 188 138, 194 143" />
            <path d="M 208 115 Q 212 120, 212 130 Q 212 138, 206 143" />
            <ellipse cx="200" cy="130" rx="12" ry="13" strokeWidth="0.5" strokeDasharray="2,2.5" />
          </g>

          <g opacity="0.28" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 194 145 Q 190 152, 190 160 Q 190 168, 200 172" />
            <path d="M 206 145 Q 210 152, 210 160 Q 210 168, 200 172" />
            <ellipse cx="200" cy="158" rx="10" ry="12" strokeWidth="0.4" strokeDasharray="2,3" />
          </g>

          <g opacity="0.38" stroke="rgba(139,249,245,1)" fill="none">
            <path d="M 192 174 Q 192 178, 192 182 Q 192 188, 200 188 Q 208 188, 208 182 Q 208 178, 208 174" strokeWidth="0.8" />
            <path d="M 195 182 Q 200 186, 205 182" strokeWidth="0.6" />
            <line x1="200" y1="177" x2="200" y2="184" strokeWidth="0.4" strokeDasharray="1,1.5" />
          </g>

          <g opacity="0.38" stroke="rgba(139,249,245,1)" fill="none">
            <ellipse cx="200" cy="192" rx="6" ry="3" strokeWidth="0.8" />
            <line x1="194" y1="192" x2="196" y2="188" strokeWidth="0.6" />
            <line x1="206" y1="192" x2="204" y2="188" strokeWidth="0.6" />
            <path d="M 195 195 Q 200 198, 205 195" strokeWidth="0.5" />
          </g>

          <g opacity="0.22" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <line x1="200" y1="200" x2="200" y2="258" strokeDasharray="3,2.5" />
            <line x1="197" y1="204" x2="197" y2="254" strokeWidth="0.35" strokeDasharray="2,3.5" />
            <line x1="203" y1="204" x2="203" y2="254" strokeWidth="0.35" strokeDasharray="2,3.5" />
          </g>

          <g opacity="0.22" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.6">
            <path d="M 200 258 Q 182 266, 165 280 Q 148 296, 135 322" />
            <path d="M 200 258 Q 218 266, 235 280 Q 252 296, 265 322" />
          </g>

          <g opacity="0.16" fill="rgba(139,249,245,0.04)" stroke="rgba(139,249,245,1)" strokeWidth="0.5">
            <ellipse cx="155" cy="320" rx="50" ry="65" />
            <ellipse cx="245" cy="320" rx="50" ry="65" />
          </g>

          <g opacity="0.13" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.4">
            <path d="M 130 280 Q 155 268, 185 273 Q 200 276, 215 273 Q 245 268, 270 280" />
            <path d="M 120 305 Q 150 288, 185 294 Q 200 297, 215 294 Q 250 288, 280 305" />
            <path d="M 115 330 Q 148 312, 185 318 Q 200 321, 215 318 Q 252 312, 285 330" />
            <path d="M 112 355 Q 148 338, 185 343 Q 200 346, 215 343 Q 252 338, 288 355" />
          </g>

          <g opacity="0.1" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.3">
            <line x1="183" y1="228" x2="177" y2="400" />
            <line x1="217" y1="228" x2="223" y2="400" />
          </g>

          <g opacity="0.18" stroke="rgba(139,249,245,1)" fill="none" strokeWidth="0.5">
            <path d="M 168 230 Q 165 236, 165 244 Q 165 250, 170 254" />
            <path d="M 232 230 Q 235 236, 235 244 Q 235 250, 230 254" />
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
              <line x1="200" y1="25" x2="200" y2="440" stroke="rgba(139,249,245,1)" strokeWidth="0.4" strokeDasharray="4,8" />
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
