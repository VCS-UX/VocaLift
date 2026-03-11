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
  { id: 'whistle', register: 'Whistle', label: 'Whistle Register', color: '#A855F7', yStart: 20, yEnd: 60, desc: '1000Hz+' },
  { id: 'head', register: 'Head', label: 'Head Voice', color: '#4ECDC4', yStart: 60, yEnd: 120, desc: '500-1000Hz' },
  { id: 'mixHead', register: 'Mix-Head', label: 'Upper Passaggio', color: '#89DFD8', yStart: 120, yEnd: 150, desc: '' },
  { id: 'mixed', register: 'Mixed', label: 'Mix Voice', color: '#FFD700', yStart: 150, yEnd: 220, desc: '250-500Hz' },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Lower Passaggio', color: '#FFAB5E', yStart: 220, yEnd: 250, desc: '' },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', color: '#FF8B3D', yStart: 250, yEnd: 470, desc: '80-250Hz' },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', color: '#FF4444', yStart: 220, yEnd: 260, desc: '<80Hz' },
];

const anatomicalLabels = [
  { name: 'Frontal Sinus', y: 68, description: 'Resonance amplification' },
  { name: 'Nasal Cavity', y: 100, description: 'Head voice resonator' },
  { name: 'Maxillary Sinus', y: 118, description: 'Sympathetic vibration' },
  { name: 'Pharynx', y: 172, description: 'Mix voice blending zone' },
  { name: 'Vocal Folds', y: 232, description: 'Sound source (Larynx)' },
  { name: 'Trachea', y: 280, description: 'Airway passage' },
  { name: 'Lungs', y: 370, description: 'Air supply' },
  { name: 'Sternum', y: 420, description: 'Chest resonance point' },
];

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
    return 470 - (normalized * 450);
  }, [pitch]);

  const activeColor = floorColors[currentRegister] || '#8BF9F5';

  return (
    <div className="w-full" role="img" aria-label={`Vocal resonance map showing ${isActive ? `active ${currentRegister} register` : 'vocal registers on anatomical cross-section'}`}>
      <div className="relative mb-4">
        <svg
          viewBox="0 0 520 500"
          className="w-full h-auto"
          style={{ maxWidth: '520px', margin: '0 auto', display: 'block' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bodyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(180, 195, 210, 0.12)" />
              <stop offset="40%" stopColor="rgba(160, 175, 195, 0.08)" />
              <stop offset="100%" stopColor="rgba(140, 155, 175, 0.05)" />
            </linearGradient>
            <linearGradient id="bodyStroke" x1="0" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="rgba(139, 249, 245, 0.55)" />
              <stop offset="50%" stopColor="rgba(139, 249, 245, 0.35)" />
              <stop offset="100%" stopColor="rgba(139, 249, 245, 0.15)" />
            </linearGradient>
            <linearGradient id="nasalFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(239, 120, 140, 0.6)" />
              <stop offset="100%" stopColor="rgba(220, 100, 120, 0.4)" />
            </linearGradient>
            <linearGradient id="pharynxFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(240, 140, 100, 0.55)" />
              <stop offset="100%" stopColor="rgba(220, 120, 80, 0.4)" />
            </linearGradient>
            <linearGradient id="tracheaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(220, 160, 140, 0.5)" />
              <stop offset="100%" stopColor="rgba(200, 140, 120, 0.35)" />
            </linearGradient>
            <linearGradient id="lungFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(240, 150, 160, 0.35)" />
              <stop offset="100%" stopColor="rgba(220, 130, 140, 0.2)" />
            </linearGradient>
            <linearGradient id="spineFill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(200, 210, 220, 0.3)" />
              <stop offset="100%" stopColor="rgba(180, 190, 200, 0.15)" />
            </linearGradient>
            <linearGradient id="headZoneGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(78, 205, 196, 0.25)" />
              <stop offset="100%" stopColor="rgba(78, 205, 196, 0.05)" />
            </linearGradient>
            <linearGradient id="mixZoneGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 215, 0, 0.2)" />
              <stop offset="100%" stopColor="rgba(255, 215, 0, 0.05)" />
            </linearGradient>
            <linearGradient id="chestZoneGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 139, 61, 0.2)" />
              <stop offset="100%" stopColor="rgba(255, 139, 61, 0.05)" />
            </linearGradient>
            <filter id="organGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="zoneGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="16" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="labelGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>

            <clipPath id="profileClip">
              <path d={PROFILE_PATH} />
            </clipPath>
          </defs>

          <path d={PROFILE_PATH} fill="url(#bodyFill)" />

          <g clipPath="url(#profileClip)">
            {isActive && activeZones.map(zone => (
              <rect
                key={zone.id + '-zone'}
                x="20" y={zone.yStart}
                width="340" height={zone.yEnd - zone.yStart}
                fill={zone.color}
                opacity={zone.register === currentRegister ? 0.18 : 0.06}
                filter="url(#zoneGlow)"
                className={zone.register === currentRegister ? 'animate-zone-pulse' : ''}
              />
            ))}

            {!isActive && (
              <>
                <rect x="20" y="20" width="340" height="130" fill="url(#headZoneGrad)" />
                <rect x="20" y="150" width="340" height="100" fill="url(#mixZoneGrad)" />
                <rect x="20" y="250" width="340" height="220" fill="url(#chestZoneGrad)" />
              </>
            )}

            <g opacity="0.3">
              {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16].map(i => {
                const y = 130 + i * 20;
                return (
                  <rect
                    key={'vert-' + i}
                    x="108" y={y}
                    width="16" height="14"
                    rx="3" ry="3"
                    fill="url(#spineFill)"
                    stroke="rgba(200,210,220,0.2)"
                    strokeWidth="0.5"
                  />
                );
              })}
            </g>
          </g>

          <path d={PROFILE_PATH} fill="none" stroke="url(#bodyStroke)" strokeWidth="1.8" strokeLinejoin="round" />

          <g>
            <path
              d="M 192 58 Q 185 55, 178 58 Q 170 62, 168 70 Q 166 78, 170 84 Q 175 90, 185 90 Q 192 90, 192 84 L 192 58 Z"
              fill="rgba(139, 180, 200, 0.2)"
              stroke="rgba(139, 249, 245, 0.3)"
              strokeWidth="0.6"
            />
            <text x="178" y="75" fontSize="5" fill="rgba(139,249,245,0.4)" fontFamily="Inter, sans-serif" textAnchor="middle">sinus</text>
          </g>

          <g>
            <path
              d="M 245 88 L 260 88 Q 268 88, 268 96 L 268 110 Q 266 118, 258 120 L 220 120 Q 215 118, 212 112 L 212 100 Q 212 92, 220 90 L 245 88 Z"
              fill="url(#nasalFill)"
              stroke="rgba(239, 120, 140, 0.5)"
              strokeWidth="0.8"
              filter="url(#organGlow)"
            />
            <line x1="230" y1="94" x2="230" y2="116" stroke="rgba(255,180,190,0.3)" strokeWidth="0.4" />
            <line x1="242" y1="92" x2="242" y2="117" stroke="rgba(255,180,190,0.3)" strokeWidth="0.4" />
            <line x1="254" y1="90" x2="254" y2="115" stroke="rgba(255,180,190,0.3)" strokeWidth="0.4" />
          </g>

          <g>
            <path
              d="M 210 90 Q 200 92, 196 98 Q 192 105, 195 112 Q 198 118, 210 120"
              fill="rgba(200, 140, 160, 0.25)"
              stroke="rgba(200, 150, 170, 0.4)"
              strokeWidth="0.6"
            />
          </g>

          <g>
            <path
              d="M 218 122 L 252 122 Q 258 122, 260 128 L 262 140 Q 262 148, 256 152 L 218 152 Q 210 152, 208 145 L 206 132 Q 206 125, 212 122 Z"
              fill="rgba(220, 130, 130, 0.2)"
              stroke="rgba(220, 150, 150, 0.3)"
              strokeWidth="0.6"
            />
            <path d="M 235 128 Q 240 138, 235 148" stroke="rgba(255,160,160,0.3)" strokeWidth="0.5" fill="none" />
          </g>

          <g>
            <path
              d="M 210 155 L 240 155 Q 250 155, 252 165 L 254 200 Q 254 215, 245 220 L 195 220 Q 185 215, 185 200 L 187 165 Q 188 155, 198 155 Z"
              fill="url(#pharynxFill)"
              stroke="rgba(240, 160, 120, 0.5)"
              strokeWidth="0.8"
              filter="url(#organGlow)"
            />
            <path d="M 210 165 Q 220 175, 210 185 Q 220 195, 210 208" stroke="rgba(255,180,140,0.4)" strokeWidth="0.5" fill="none" />
            <path d="M 230 162 Q 240 175, 230 188 Q 238 198, 230 212" stroke="rgba(255,180,140,0.3)" strokeWidth="0.4" fill="none" />
          </g>

          <g>
            <ellipse cx="248" cy="210" rx="8" ry="4"
              fill="rgba(255, 200, 100, 0.4)"
              stroke="rgba(255, 220, 120, 0.6)"
              strokeWidth="0.7"
            />
          </g>

          <g filter="url(#organGlow)">
            <path
              d="M 196 222 Q 196 228, 200 232 Q 210 240, 230 240 Q 240 240, 244 232 Q 248 228, 248 222"
              fill="none"
              stroke="rgba(255, 200, 100, 0.7)"
              strokeWidth="1.2"
            />
            <ellipse cx="215" cy="230" rx="5" ry="2.5"
              fill="rgba(255, 220, 150, 0.5)"
              stroke="rgba(255, 230, 160, 0.7)"
              strokeWidth="0.8"
            />
            <ellipse cx="230" cy="230" rx="5" ry="2.5"
              fill="rgba(255, 220, 150, 0.5)"
              stroke="rgba(255, 230, 160, 0.7)"
              strokeWidth="0.8"
            />
            <line x1="220" y1="228" x2="225" y2="228" stroke="rgba(255,240,180,0.6)" strokeWidth="0.6" />
          </g>

          <g>
            <path
              d="M 210 245 Q 208 250, 210 260 L 212 310 Q 212 318, 218 320 L 226 320 Q 232 318, 232 310 L 234 260 Q 236 250, 234 245"
              fill="url(#tracheaFill)"
              stroke="rgba(220, 170, 150, 0.5)"
              strokeWidth="0.8"
              filter="url(#organGlow)"
            />
            {[0,1,2,3,4,5,6,7].map(i => (
              <path
                key={'ring-' + i}
                d={`M 212 ${252 + i * 9} Q 222 ${255 + i * 9}, 232 ${252 + i * 9}`}
                fill="none"
                stroke="rgba(230, 190, 170, 0.4)"
                strokeWidth="0.5"
              />
            ))}
          </g>

          <g>
            <path
              d="M 218 320 Q 200 325, 175 340 Q 145 360, 125 390 Q 110 415, 115 440 Q 120 460, 140 465 Q 160 468, 185 455 Q 205 442, 215 420 Q 220 405, 218 380 Z"
              fill="url(#lungFill)"
              stroke="rgba(240, 160, 170, 0.35)"
              strokeWidth="0.7"
              filter="url(#organGlow)"
            />
            <path d="M 218 320 Q 170 345, 150 380" stroke="rgba(240,170,180,0.25)" strokeWidth="0.5" fill="none" />
            <path d="M 200 340 Q 165 365, 140 400" stroke="rgba(240,170,180,0.2)" strokeWidth="0.4" fill="none" />
            <path d="M 190 355 Q 160 378, 138 420" stroke="rgba(240,170,180,0.15)" strokeWidth="0.4" fill="none" />
          </g>

          <g>
            <path
              d="M 226 320 Q 245 325, 270 340 Q 300 360, 318 390 Q 332 415, 328 440 Q 322 460, 302 465 Q 282 468, 258 455 Q 238 442, 228 420 Q 224 405, 226 380 Z"
              fill="url(#lungFill)"
              stroke="rgba(240, 160, 170, 0.35)"
              strokeWidth="0.7"
              filter="url(#organGlow)"
            />
            <path d="M 226 320 Q 275 345, 295 380" stroke="rgba(240,170,180,0.25)" strokeWidth="0.5" fill="none" />
            <path d="M 245 340 Q 280 365, 305 400" stroke="rgba(240,170,180,0.2)" strokeWidth="0.4" fill="none" />
            <path d="M 254 355 Q 285 378, 308 420" stroke="rgba(240,170,180,0.15)" strokeWidth="0.4" fill="none" />
          </g>

          <g opacity="0.2">
            {[0,1,2,3,4,5,6,7,8].map(i => {
              const y = 310 + i * 18;
              const spread = 20 + i * 15;
              return (
                <path
                  key={'rib-' + i}
                  d={`M ${116 - i * 2} ${y} Q ${222 - spread / 2} ${y - 5}, ${222} ${y} Q ${222 + spread / 2} ${y - 5}, ${328 + i * 2} ${y}`}
                  fill="none"
                  stroke="rgba(200, 210, 220, 0.4)"
                  strokeWidth="1"
                />
              );
            })}
          </g>

          <g opacity="0.15">
            <line x1="222" y1="295" x2="222" y2="470" stroke="rgba(200, 210, 220, 0.5)" strokeWidth="2" />
          </g>

          {isActive && pitchY !== null && (
            <g>
              <line x1="60" y1={pitchY} x2="380" y2={pitchY} stroke={activeColor} strokeWidth="1.5" strokeDasharray="6,4" opacity="0.5" />
              <rect x="385" y={pitchY - 12} width="52" height="24" rx="8" fill={activeColor} opacity="0.2" stroke={activeColor} strokeWidth="0.5" strokeOpacity="0.3" />
              <text x="411" y={pitchY + 4} textAnchor="middle" fill={activeColor} fontSize="10" fontWeight="700" fontFamily="Inter, system-ui, sans-serif">{Math.round(pitch)}Hz</text>
            </g>
          )}

          {registerZones
            .filter(z => z.register !== 'Vocal Fry' && z.register !== 'Chest-Mix' && z.register !== 'Mix-Head')
            .map(zone => {
              const isZoneActive = isActive && activeZones.some(az => az.id === zone.id);
              const midY = (zone.yStart + zone.yEnd) / 2;
              const opacity = isZoneActive ? 1 : 0.5;
              return (
                <g key={zone.id + '-indicator'}>
                  <rect
                    x="2" y={zone.yStart + 2}
                    width="5" height={zone.yEnd - zone.yStart - 4}
                    rx="2.5"
                    fill={zone.color}
                    opacity={isZoneActive ? 0.8 : 0.25}
                    filter={isZoneActive ? "url(#softGlow)" : undefined}
                  />
                  <text
                    x="14" y={midY + 4}
                    fill={zone.color}
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                    opacity={opacity}
                    style={{ textTransform: 'uppercase' as const, letterSpacing: '0.05em' }}
                  >
                    {zone.label}
                  </text>
                  {zone.desc && (
                    <text
                      x="14" y={midY + 16}
                      fill={zone.color}
                      fontSize="7"
                      fontWeight="400"
                      fontFamily="Inter, system-ui, sans-serif"
                      opacity={opacity * 0.6}
                    >
                      {zone.desc}
                    </text>
                  )}
                </g>
              );
          })}

          {anatomicalLabels.map((lm, i) => {
            const isLmActive = isActive && (
              (lm.name === 'Frontal Sinus' && (currentRegister === 'Head' || currentRegister === 'Whistle' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Nasal Cavity' && (currentRegister === 'Head' || currentRegister === 'Mixed' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Maxillary Sinus' && (currentRegister === 'Head' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Pharynx' && (currentRegister === 'Mixed' || currentRegister === 'Chest-Mix')) ||
              (lm.name === 'Vocal Folds' && (currentRegister === 'Vocal Fry' || currentRegister === 'Chest' || currentRegister === 'Chest-Mix' || currentRegister === 'Mixed')) ||
              (lm.name === 'Trachea' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (lm.name === 'Lungs' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (lm.name === 'Sternum' && currentRegister === 'Chest')
            );

            const labelX = 365;
            const dotX = 280 + (lm.y > 300 ? (lm.y - 300) * 0.3 : 0);
            const color = isLmActive ? activeColor : 'rgba(200, 210, 220, 0.7)';
            const textOpacity = isLmActive ? 1 : 0.55;

            return (
              <g key={lm.name} filter={isLmActive ? "url(#labelGlow)" : undefined}>
                <circle cx={dotX} cy={lm.y} r={isLmActive ? 3 : 2} fill={color} opacity={isLmActive ? 0.9 : 0.4} />
                {isLmActive && (
                  <circle cx={dotX} cy={lm.y} r="6" fill="none" stroke={activeColor} strokeWidth="0.6" opacity="0.4" className="animate-breathe" />
                )}
                <line x1={dotX + 4} y1={lm.y} x2={labelX - 4} y2={lm.y} stroke={color} strokeWidth="0.5" opacity={textOpacity * 0.5} strokeDasharray="2,2" />
                <text
                  x={labelX} y={lm.y - 2}
                  fill={color}
                  fontSize="9"
                  fontWeight={isLmActive ? '700' : '500'}
                  fontFamily="Inter, system-ui, sans-serif"
                  opacity={textOpacity}
                  style={{ textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}
                >
                  {lm.name}
                </text>
                <text
                  x={labelX} y={lm.y + 10}
                  fill={color}
                  fontSize="7"
                  fontWeight="400"
                  fontFamily="Inter, system-ui, sans-serif"
                  opacity={textOpacity * 0.6}
                >
                  {lm.description}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className="rounded-2xl p-4 mt-2"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderTopColor: 'rgba(255,255,255,0.14)',
        }}
        role="list"
        aria-label="Vocal frequency placement legend"
      >
        <h4 className="font-bold text-[var(--brand-text)] mb-3 text-center text-xs tracking-wider" style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>Vocal Frequency Placements</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Chest Voice', color: '#FF8B3D', range: '80 - 250 Hz' },
            { name: 'Mix Voice', color: '#FFD700', range: '250 - 500 Hz' },
            { name: 'Head Voice', color: '#4ECDC4', range: '500 - 1000 Hz' },
            { name: 'Whistle', color: '#A855F7', range: '1000+ Hz' },
          ].map(item => (
            <div
              key={item.name}
              className="flex items-center space-x-2.5 p-2.5 rounded-xl"
              style={{
                background: `linear-gradient(135deg, ${item.color}08, ${item.color}03)`,
                border: `1px solid ${item.color}20`,
              }}
              role="listitem"
            >
              <div
                className="w-3 h-8 rounded-full flex-shrink-0"
                style={{
                  background: `linear-gradient(to bottom, ${item.color}, ${item.color}60)`,
                  boxShadow: `0 0 10px ${item.color}40`,
                }}
                aria-hidden="true"
              />
              <div>
                <div className="text-[var(--brand-text)] font-semibold text-xs">{item.name}</div>
                <div className="text-[var(--brand-text-secondary)] text-[10px] font-medium">{item.range}</div>
              </div>
            </div>
          ))}
        </div>
        {isActive && (
          <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center justify-center space-x-2" role="status" aria-live="polite">
              <div className="w-2.5 h-2.5 rounded-full animate-pulse-slow" style={{ backgroundColor: activeColor, boxShadow: `0 0 10px ${activeColor}60` }} aria-hidden="true" />
              <span className="text-xs font-semibold" style={{ color: activeColor }}>Active: {currentRegister}</span>
              {pitch > 0 && <span className="text-xs font-medium mono" style={{ color: activeColor, opacity: 0.7 }}>{Math.round(pitch)}Hz</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const PROFILE_PATH = `
  M 200 20
  C 170 20, 130 30, 115 55
  C 100 80, 98 110, 105 135
  C 108 148, 112 155, 108 165
  C 104 175, 100 185, 100 200
  C 100 215, 98 230, 95 245
  C 90 260, 75 275, 55 285
  L 40 295
  L 40 475
  L 400 475
  L 400 295
  L 388 285
  C 370 275, 354 260, 348 245
  C 344 230, 342 215, 340 200
  C 338 185, 334 175, 328 165
  C 322 155, 318 148, 316 140
  C 312 128, 308 118, 290 112
  C 282 108, 280 104, 280 98
  Q 282 90, 288 84
  Q 294 76, 292 68
  Q 288 56, 276 50
  Q 264 44, 260 38
  C 255 30, 248 24, 240 20
  C 228 16, 212 16, 200 20 Z
`;
