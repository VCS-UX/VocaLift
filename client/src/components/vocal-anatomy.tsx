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
  { id: 'whistle', register: 'Whistle', label: 'Whistle Register', color: '#A855F7', yStart: 30, yEnd: 70, desc: '1000Hz+' },
  { id: 'head', register: 'Head', label: 'Head Voice', color: '#4ECDC4', yStart: 70, yEnd: 150, desc: '500 - 1000Hz' },
  { id: 'mixHead', register: 'Mix-Head', label: 'Upper Passaggio', color: '#89DFD8', yStart: 150, yEnd: 175 },
  { id: 'mixed', register: 'Mixed', label: 'Mix Voice', color: '#FFD700', yStart: 175, yEnd: 255, desc: '250 - 500Hz' },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Lower Passaggio', color: '#FFAB5E', yStart: 255, yEnd: 280 },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', color: '#FF8B3D', yStart: 280, yEnd: 520, desc: '80 - 250Hz' },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', color: '#FF4444', yStart: 255, yEnd: 285 },
];

const anatomicalLabels = [
  { name: 'Frontal Sinus', y: 78, dotX: 260 },
  { name: 'Nasal Cavity', y: 118, dotX: 250 },
  { name: 'Maxillary Sinus', y: 140, dotX: 285 },
  { name: 'Pharynx', y: 210, dotX: 255 },
  { name: 'Vocal Folds', y: 268, dotX: 258 },
  { name: 'Trachea', y: 320, dotX: 250 },
  { name: 'Lungs', y: 420, dotX: 330 },
  { name: 'Sternum', y: 470, dotX: 250 },
];

export function VocalAnatomy({ currentRegister = 'Chest', pitch = 0, isActive = false }: VocalAnatomyProps) {
  const cx = 250;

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
    return 520 - (normalized * 490);
  }, [pitch]);

  const activeColor = floorColors[currentRegister] || '#8BF9F5';

  return (
    <div className="w-full" role="img" aria-label={`Vocal resonance map showing ${isActive ? `active ${currentRegister} register` : 'vocal registers on anatomical cross-section'}`}>
      <div className="relative mb-4">
        <svg
          viewBox="0 0 560 550"
          className="w-full h-auto"
          style={{ maxWidth: '560px', margin: '0 auto', display: 'block' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(180, 195, 210, 0.13)" />
              <stop offset="50%" stopColor="rgba(160, 175, 195, 0.08)" />
              <stop offset="100%" stopColor="rgba(140, 155, 175, 0.04)" />
            </linearGradient>
            <linearGradient id="outStroke" x1="0.3" y1="0" x2="0.7" y2="1">
              <stop offset="0%" stopColor="rgba(139, 249, 245, 0.5)" />
              <stop offset="50%" stopColor="rgba(139, 249, 245, 0.3)" />
              <stop offset="100%" stopColor="rgba(139, 249, 245, 0.12)" />
            </linearGradient>
            <linearGradient id="headZG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(78, 205, 196, 0.2)" />
              <stop offset="100%" stopColor="rgba(78, 205, 196, 0.03)" />
            </linearGradient>
            <linearGradient id="mixZG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 215, 0, 0.16)" />
              <stop offset="100%" stopColor="rgba(255, 215, 0, 0.03)" />
            </linearGradient>
            <linearGradient id="chestZG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 139, 61, 0.16)" />
              <stop offset="100%" stopColor="rgba(255, 139, 61, 0.03)" />
            </linearGradient>
            <radialGradient id="sinusGlow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="rgba(100, 190, 230, 0.4)" />
              <stop offset="100%" stopColor="rgba(80, 160, 200, 0.08)" />
            </radialGradient>
            <radialGradient id="nasalGlow" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="rgba(240, 130, 150, 0.5)" />
              <stop offset="100%" stopColor="rgba(220, 110, 130, 0.1)" />
            </radialGradient>
            <radialGradient id="maxGlow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="rgba(180, 140, 200, 0.35)" />
              <stop offset="100%" stopColor="rgba(160, 120, 180, 0.06)" />
            </radialGradient>
            <radialGradient id="pharGlow" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="rgba(245, 155, 105, 0.45)" />
              <stop offset="100%" stopColor="rgba(225, 135, 85, 0.08)" />
            </radialGradient>
            <radialGradient id="laryGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="rgba(255, 215, 130, 0.45)" />
              <stop offset="100%" stopColor="rgba(240, 195, 110, 0.08)" />
            </radialGradient>
            <radialGradient id="trachGlow" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="rgba(225, 175, 155, 0.4)" />
              <stop offset="100%" stopColor="rgba(205, 155, 135, 0.08)" />
            </radialGradient>
            <radialGradient id="lungGlowL" cx="60%" cy="40%" r="60%">
              <stop offset="0%" stopColor="rgba(245, 165, 175, 0.3)" />
              <stop offset="100%" stopColor="rgba(225, 145, 155, 0.05)" />
            </radialGradient>
            <radialGradient id="lungGlowR" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="rgba(245, 165, 175, 0.3)" />
              <stop offset="100%" stopColor="rgba(225, 145, 155, 0.05)" />
            </radialGradient>
            <filter id="og" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="zg" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="20" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="sg" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="lg" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <clipPath id="bClip">
              <ellipse cx={cx} cy="100" rx="80" ry="72" />
              <rect x={cx - 32} y="168" width="64" height="50" rx="10" />
              <path d={`M ${cx - 32} 200 L ${cx - 150} 290 L ${cx - 150} 530 L ${cx + 150} 530 L ${cx + 150} 290 L ${cx + 32} 200 Z`} />
            </clipPath>
          </defs>

          <ellipse cx={cx} cy="100" rx="80" ry="72" fill="url(#skinGrad)" stroke="url(#outStroke)" strokeWidth="1.6" />

          <path
            d={`M ${cx - 28} 168 Q ${cx - 30} 160, ${cx - 35} 155 Q ${cx - 45} 148, ${cx - 55} 147 Q ${cx - 68} 146, ${cx - 74} 150 Q ${cx - 80} 155, ${cx - 80} 163 L ${cx - 80} 168 L ${cx + 80} 168 L ${cx + 80} 163 Q ${cx + 80} 155, ${cx + 74} 150 Q ${cx + 68} 146, ${cx + 55} 147 Q ${cx + 45} 148, ${cx + 35} 155 Q ${cx + 30} 160, ${cx + 28} 168 Z`}
            fill="url(#skinGrad)" stroke="none"
          />

          <rect x={cx - 28} y="155" width="56" height="60" rx="8" fill="url(#skinGrad)" stroke="url(#outStroke)" strokeWidth="1.4" />

          <path
            d={`M ${cx - 28} 205 Q ${cx - 60} 215, ${cx - 100} 235 Q ${cx - 135} 255, ${cx - 148} 280 L ${cx - 148} 530 L ${cx + 148} 530 L ${cx + 148} 280 Q ${cx + 135} 255, ${cx + 100} 235 Q ${cx + 60} 215, ${cx + 28} 205`}
            fill="url(#skinGrad)" stroke="url(#outStroke)" strokeWidth="1.6" strokeLinejoin="round"
          />

          <g>
            {!isActive && (
              <>
                <ellipse cx={cx} cy="85" rx="78" ry="55" fill="url(#headZG)" opacity="0.7" />
                <rect x={cx - 27} y="155" width="54" height="60" rx="6" fill="url(#mixZG)" opacity="0.7" />
                <path
                  d={`M ${cx - 28} 205 Q ${cx - 60} 215, ${cx - 100} 235 Q ${cx - 135} 255, ${cx - 146} 280 L ${cx - 146} 520 L ${cx + 146} 520 L ${cx + 146} 280 Q ${cx + 135} 255, ${cx + 100} 235 Q ${cx + 60} 215, ${cx + 28} 205`}
                  fill="url(#chestZG)" opacity="0.7"
                />
              </>
            )}

            {isActive && activeZones.map(zone => (
              <rect
                key={zone.id + '-z'}
                x={cx - 150} y={zone.yStart}
                width="300" height={zone.yEnd - zone.yStart}
                fill={zone.color}
                opacity={zone.register === currentRegister ? 0.15 : 0.05}
                filter="url(#zg)"
                className={zone.register === currentRegister ? 'animate-zone-pulse' : ''}
              />
            ))}
          </g>

          <g opacity="0.25" stroke="rgba(139,249,245,0.6)" fill="none" strokeWidth="0.6">
            <ellipse cx={cx - 18} cy="96" rx="8" ry="6" />
            <ellipse cx={cx + 18} cy="96" rx="8" ry="6" />
            <circle cx={cx - 18} cy="96" r="2.5" fill="rgba(139,249,245,0.05)" stroke="none" />
            <circle cx={cx + 18} cy="96" r="2.5" fill="rgba(139,249,245,0.05)" stroke="none" />
          </g>
          <g opacity="0.18" stroke="rgba(139,249,245,0.5)" fill="none" strokeWidth="0.5">
            <path d={`M ${cx - 8} 86 Q ${cx - 15} 85, ${cx - 21} 87 Q ${cx - 26} 90, ${cx - 27} 93`} />
            <path d={`M ${cx + 8} 86 Q ${cx + 15} 85, ${cx + 21} 87 Q ${cx + 26} 90, ${cx + 27} 93`} />
          </g>
          <g opacity="0.16" stroke="rgba(139,249,245,0.5)" fill="none" strokeWidth="0.5">
            <path d={`M ${cx} 106 L ${cx} 116`} />
            <path d={`M ${cx - 3} 114 Q ${cx} 117, ${cx + 3} 114`} />
          </g>
          <g opacity="0.16" stroke="rgba(139,249,245,0.4)" fill="none" strokeWidth="0.5">
            <path d={`M ${cx - 8} 126 Q ${cx} 130, ${cx + 8} 126`} />
          </g>

          <g filter="url(#og)">
            <ellipse cx={cx - 20} cy="72" rx="16" ry="9" fill="url(#sinusGlow)" stroke="rgba(100, 190, 230, 0.4)" strokeWidth="0.6" />
            <ellipse cx={cx + 20} cy="72" rx="16" ry="9" fill="url(#sinusGlow)" stroke="rgba(100, 190, 230, 0.4)" strokeWidth="0.6" />
          </g>

          <g filter="url(#og)">
            <path
              d={`M ${cx} 96 Q ${cx - 8} 100, ${cx - 10} 108 L ${cx - 8} 122 Q ${cx - 6} 128, ${cx} 130 Q ${cx + 6} 128, ${cx + 8} 122 L ${cx + 10} 108 Q ${cx + 8} 100, ${cx} 96 Z`}
              fill="url(#nasalGlow)" stroke="rgba(240, 140, 160, 0.4)" strokeWidth="0.6"
            />
            <line x1={cx} y1="100" x2={cx} y2="128" stroke="rgba(255,170,180,0.25)" strokeWidth="0.4" />
          </g>

          <g filter="url(#og)">
            <ellipse cx={cx - 38} cy="115" rx="20" ry="14" fill="url(#maxGlow)" stroke="rgba(180, 150, 210, 0.35)" strokeWidth="0.6" />
            <ellipse cx={cx + 38} cy="115" rx="20" ry="14" fill="url(#maxGlow)" stroke="rgba(180, 150, 210, 0.35)" strokeWidth="0.6" />
          </g>

          <g filter="url(#og)">
            <path
              d={`M ${cx - 16} 175 Q ${cx - 20} 182, ${cx - 20} 195 L ${cx - 18} 230 Q ${cx - 15} 240, ${cx} 244 Q ${cx + 15} 240, ${cx + 18} 230 L ${cx + 20} 195 Q ${cx + 20} 182, ${cx + 16} 175 Z`}
              fill="url(#pharGlow)" stroke="rgba(245, 165, 125, 0.4)" strokeWidth="0.7"
            />
            {[0, 1, 2, 3].map(i => (
              <path
                key={'ph-' + i}
                d={`M ${cx - 14 + i} ${188 + i * 13} Q ${cx} ${191 + i * 13}, ${cx + 14 - i} ${188 + i * 13}`}
                fill="none" stroke="rgba(255,185,145,0.2)" strokeWidth="0.4"
              />
            ))}
          </g>

          <g filter="url(#og)">
            <path
              d={`M ${cx - 22} 250 Q ${cx - 26} 256, ${cx - 26} 264 Q ${cx - 26} 274, ${cx - 18} 280 Q ${cx - 10} 285, ${cx} 286 Q ${cx + 10} 285, ${cx + 18} 280 Q ${cx + 26} 274, ${cx + 26} 264 Q ${cx + 26} 256, ${cx + 22} 250 Z`}
              fill="url(#laryGlow)" stroke="rgba(255, 225, 140, 0.45)" strokeWidth="0.8"
            />
            <ellipse cx={cx - 9} cy="266" rx="7" ry="4" fill="rgba(255, 235, 170, 0.35)" stroke="rgba(255, 245, 190, 0.5)" strokeWidth="0.6" />
            <ellipse cx={cx + 9} cy="266" rx="7" ry="4" fill="rgba(255, 235, 170, 0.35)" stroke="rgba(255, 245, 190, 0.5)" strokeWidth="0.6" />
            <line x1={cx - 2} y1="264" x2={cx + 2} y2="264" stroke="rgba(255,250,200,0.4)" strokeWidth="0.5" />
            <path d={`M ${cx - 12} 276 Q ${cx} 282, ${cx + 12} 276`} fill="none" stroke="rgba(255,235,160,0.3)" strokeWidth="0.5" />
          </g>

          <g filter="url(#og)">
            <path
              d={`M ${cx - 11} 290 Q ${cx - 13} 296, ${cx - 13} 305 L ${cx - 11} 355 Q ${cx - 9} 362, ${cx} 364 Q ${cx + 9} 362, ${cx + 11} 355 L ${cx + 13} 305 Q ${cx + 13} 296, ${cx + 11} 290`}
              fill="url(#trachGlow)" stroke="rgba(225, 185, 165, 0.4)" strokeWidth="0.7"
            />
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
              <path
                key={'tr-' + i}
                d={`M ${cx - 12} ${296 + i * 8} Q ${cx} ${299 + i * 8}, ${cx + 12} ${296 + i * 8}`}
                fill="none" stroke="rgba(235, 205, 185, 0.3)" strokeWidth="0.5"
              />
            ))}
          </g>

          <g filter="url(#og)">
            <path
              d={`M ${cx - 8} 364 Q ${cx - 25} 370, ${cx - 50} 380 Q ${cx - 80} 395, ${cx - 95} 415 Q ${cx - 108} 435, ${cx - 105} 455 Q ${cx - 100} 472, ${cx - 82} 478 Q ${cx - 62} 482, ${cx - 40} 470 Q ${cx - 20} 458, ${cx - 10} 435 Q ${cx - 5} 418, ${cx - 6} 395 Z`}
              fill="url(#lungGlowL)" stroke="rgba(245, 170, 180, 0.3)" strokeWidth="0.6"
            />
            <path d={`M ${cx - 10} 370 Q ${cx - 45} 392, ${cx - 72} 420`} stroke="rgba(245,180,190,0.18)" strokeWidth="0.5" fill="none" />
            <path d={`M ${cx - 20} 385 Q ${cx - 55} 405, ${cx - 85} 440`} stroke="rgba(245,180,190,0.14)" strokeWidth="0.4" fill="none" />
            <path d={`M ${cx - 30} 395 Q ${cx - 62} 415, ${cx - 92} 455`} stroke="rgba(245,180,190,0.1)" strokeWidth="0.4" fill="none" />
          </g>

          <g filter="url(#og)">
            <path
              d={`M ${cx + 8} 364 Q ${cx + 25} 370, ${cx + 50} 380 Q ${cx + 80} 395, ${cx + 95} 415 Q ${cx + 108} 435, ${cx + 105} 455 Q ${cx + 100} 472, ${cx + 82} 478 Q ${cx + 62} 482, ${cx + 40} 470 Q ${cx + 20} 458, ${cx + 10} 435 Q ${cx + 5} 418, ${cx + 6} 395 Z`}
              fill="url(#lungGlowR)" stroke="rgba(245, 170, 180, 0.3)" strokeWidth="0.6"
            />
            <path d={`M ${cx + 10} 370 Q ${cx + 45} 392, ${cx + 72} 420`} stroke="rgba(245,180,190,0.18)" strokeWidth="0.5" fill="none" />
            <path d={`M ${cx + 20} 385 Q ${cx + 55} 405, ${cx + 85} 440`} stroke="rgba(245,180,190,0.14)" strokeWidth="0.4" fill="none" />
            <path d={`M ${cx + 30} 395 Q ${cx + 62} 415, ${cx + 92} 455`} stroke="rgba(245,180,190,0.1)" strokeWidth="0.4" fill="none" />
          </g>

          <g opacity="0.15">
            <rect x={cx - 5} y="330" width="10" height="180" rx="3" fill="rgba(210, 220, 230, 0.2)" stroke="rgba(210, 220, 230, 0.25)" strokeWidth="0.5" />
          </g>

          <g opacity="0.14">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => {
              const y = 340 + i * 16;
              const w = 45 + i * 8;
              return (
                <g key={'rib-' + i}>
                  <path
                    d={`M ${cx - 6} ${y} Q ${cx - w * 0.5} ${y + 6}, ${cx - w} ${y + 14}`}
                    fill="none" stroke="rgba(200, 210, 225, 0.45)" strokeWidth="1" strokeLinecap="round"
                  />
                  <path
                    d={`M ${cx + 6} ${y} Q ${cx + w * 0.5} ${y + 6}, ${cx + w} ${y + 14}`}
                    fill="none" stroke="rgba(200, 210, 225, 0.45)" strokeWidth="1" strokeLinecap="round"
                  />
                </g>
              );
            })}
          </g>

          <g opacity="0.18">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => {
              const y = 165 + i * 24;
              return (
                <rect
                  key={'sp-' + i}
                  x={cx - 7} y={y}
                  width="14" height="18"
                  rx="3"
                  fill="rgba(200, 210, 220, 0.12)"
                  stroke="rgba(200, 210, 220, 0.15)"
                  strokeWidth="0.4"
                />
              );
            })}
          </g>

          {isActive && pitchY !== null && (
            <g>
              <line x1={cx - 140} y1={pitchY} x2={cx + 140} y2={pitchY} stroke={activeColor} strokeWidth="1.2" strokeDasharray="6,4" opacity="0.4" />
              <rect x={cx + 145} y={pitchY - 12} width="52" height="24" rx="8" fill={activeColor} opacity="0.15" stroke={activeColor} strokeWidth="0.5" strokeOpacity="0.25" />
              <text x={cx + 171} y={pitchY + 4} textAnchor="middle" fill={activeColor} fontSize="10" fontWeight="700" fontFamily="Inter, system-ui, sans-serif">{Math.round(pitch)}Hz</text>
            </g>
          )}

          {registerZones
            .filter(z => z.register !== 'Vocal Fry' && z.register !== 'Chest-Mix' && z.register !== 'Mix-Head')
            .map(zone => {
              const isZA = isActive && activeZones.some(az => az.id === zone.id);
              const midY = (zone.yStart + zone.yEnd) / 2;
              const op = isZA ? 1 : 0.45;
              return (
                <g key={zone.id + '-lbl'}>
                  <rect
                    x="10" y={zone.yStart + 3}
                    width="5" height={zone.yEnd - zone.yStart - 6}
                    rx="2.5"
                    fill={zone.color}
                    opacity={isZA ? 0.85 : 0.22}
                    filter={isZA ? "url(#sg)" : undefined}
                  />
                  <text
                    x="22" y={midY + 3}
                    fill={zone.color}
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="Inter, system-ui, sans-serif"
                    opacity={op}
                    style={{ letterSpacing: '0.04em' }}
                  >
                    {zone.label.toUpperCase()}
                  </text>
                  {zone.desc && (
                    <text
                      x="22" y={midY + 16}
                      fill={zone.color}
                      fontSize="7.5"
                      fontWeight="500"
                      fontFamily="Inter, system-ui, sans-serif"
                      opacity={op * 0.5}
                    >
                      {zone.desc}
                    </text>
                  )}
                </g>
              );
          })}

          {anatomicalLabels.map((lm) => {
            const isLmA = isActive && (
              (lm.name === 'Frontal Sinus' && (currentRegister === 'Head' || currentRegister === 'Whistle' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Nasal Cavity' && (currentRegister === 'Head' || currentRegister === 'Mixed' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Maxillary Sinus' && (currentRegister === 'Head' || currentRegister === 'Mix-Head')) ||
              (lm.name === 'Pharynx' && (currentRegister === 'Mixed' || currentRegister === 'Chest-Mix')) ||
              (lm.name === 'Vocal Folds' && (currentRegister === 'Vocal Fry' || currentRegister === 'Chest' || currentRegister === 'Chest-Mix' || currentRegister === 'Mixed')) ||
              (lm.name === 'Trachea' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (lm.name === 'Lungs' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (lm.name === 'Sternum' && currentRegister === 'Chest')
            );

            const labelX = 430;
            const color = isLmA ? activeColor : 'rgba(200, 210, 220, 0.65)';
            const tOp = isLmA ? 1 : 0.5;

            return (
              <g key={lm.name} filter={isLmA ? "url(#lg)" : undefined}>
                <circle cx={lm.dotX} cy={lm.y} r={isLmA ? 3 : 1.8} fill={color} opacity={isLmA ? 0.9 : 0.35} />
                {isLmA && (
                  <circle cx={lm.dotX} cy={lm.y} r="6" fill="none" stroke={activeColor} strokeWidth="0.5" opacity="0.3" className="animate-breathe" />
                )}
                <line x1={lm.dotX + 4} y1={lm.y} x2={labelX - 3} y2={lm.y} stroke={color} strokeWidth="0.4" opacity={tOp * 0.35} strokeDasharray="2,2" />
                <text x={labelX} y={lm.y + 4} fill={color} fontSize="10" fontWeight={isLmA ? '700' : '500'} fontFamily="Inter, system-ui, sans-serif" opacity={tOp} style={{ letterSpacing: '0.03em' }}>{lm.name.toUpperCase()}</text>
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
          borderTopColor: 'rgba(255,255,255,0.12)',
        }}
        role="list"
        aria-label="Vocal frequency placement legend"
      >
        <h4 className="font-bold text-[var(--brand-text)] mb-3 text-center text-xs" style={{ textTransform: 'uppercase', letterSpacing: '0.12em' }}>Vocal Frequency Placements</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Chest Voice', color: '#FF8B3D', range: '80 - 250 Hz', num: '1' },
            { name: 'Mix Voice', color: '#FFD700', range: '250 - 500 Hz', num: '2' },
            { name: 'Head Voice', color: '#4ECDC4', range: '500 - 1000 Hz', num: '3' },
            { name: 'Whistle', color: '#A855F7', range: '1000+ Hz', num: '4' },
          ].map(item => (
            <div
              key={item.name}
              className="flex items-center space-x-2.5 p-2.5 rounded-xl"
              style={{
                background: `linear-gradient(135deg, ${item.color}08, ${item.color}03)`,
                border: `1px solid ${item.color}18`,
              }}
              role="listitem"
            >
              <div
                className="w-3 h-7 rounded-full flex-shrink-0"
                style={{
                  background: `linear-gradient(to bottom, ${item.color}, ${item.color}50)`,
                  boxShadow: `0 0 10px ${item.color}30`,
                }}
                aria-hidden="true"
              />
              <div>
                <div className="text-[var(--brand-text)] font-semibold text-xs">{item.num}. {item.name}</div>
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
              {pitch > 0 && <span className="text-xs font-medium" style={{ color: activeColor, opacity: 0.7 }}>{Math.round(pitch)}Hz</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
