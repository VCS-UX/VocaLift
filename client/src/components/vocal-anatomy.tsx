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
  { id: 'whistle', register: 'Whistle', label: 'Whistle Register', color: '#A855F7', yStart: 18, yEnd: 50, desc: '1000Hz+' },
  { id: 'head', register: 'Head', label: 'Head Voice', color: '#4ECDC4', yStart: 50, yEnd: 130, desc: '500-1000Hz' },
  { id: 'mixHead', register: 'Mix-Head', label: 'Upper Passaggio', color: '#89DFD8', yStart: 130, yEnd: 155, desc: '' },
  { id: 'mixed', register: 'Mixed', label: 'Mix Voice', color: '#FFD700', yStart: 155, yEnd: 230, desc: '250-500Hz' },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Lower Passaggio', color: '#FFAB5E', yStart: 230, yEnd: 260, desc: '' },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', color: '#FF8B3D', yStart: 260, yEnd: 480, desc: '80-250Hz' },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', color: '#FF4444', yStart: 230, yEnd: 265, desc: '<80Hz' },
];

const anatomicalLabels = [
  { name: 'Frontal Sinus', y: 60, dotX: 248 },
  { name: 'Nasal Cavity', y: 98, dotX: 240 },
  { name: 'Maxillary Sinus', y: 118, dotX: 268 },
  { name: 'Pharynx', y: 175, dotX: 240 },
  { name: 'Vocal Folds', y: 238, dotX: 242 },
  { name: 'Trachea', y: 290, dotX: 222 },
  { name: 'Lungs', y: 380, dotX: 310 },
  { name: 'Sternum', y: 430, dotX: 222 },
];

const CX = 222;

const BODY_PATH = `
  M ${CX} 18
  C ${CX+30} 18, ${CX+62} 30, ${CX+74} 50
  C ${CX+86} 70, ${CX+88} 95, ${CX+84} 115
  C ${CX+80} 130, ${CX+70} 142, ${CX+56} 150
  C ${CX+46} 156, ${CX+38} 158, ${CX+34} 162
  C ${CX+30} 168, ${CX+30} 178, ${CX+30} 188
  C ${CX+34} 194, ${CX+50} 200, ${CX+72} 206
  C ${CX+100} 215, ${CX+130} 228, ${CX+150} 245
  C ${CX+164} 258, ${CX+170} 275, ${CX+172} 295
  L ${CX+172} 480
  L ${CX-172} 480
  L ${CX-172} 295
  C ${CX-170} 275, ${CX-164} 258, ${CX-150} 245
  C ${CX-130} 228, ${CX-100} 215, ${CX-72} 206
  C ${CX-50} 200, ${CX-34} 194, ${CX-30} 188
  C ${CX-30} 178, ${CX-30} 168, ${CX-34} 162
  C ${CX-38} 158, ${CX-46} 156, ${CX-56} 150
  C ${CX-70} 142, ${CX-80} 130, ${CX-84} 115
  C ${CX-88} 95, ${CX-86} 70, ${CX-74} 50
  C ${CX-62} 30, ${CX-30} 18, ${CX} 18 Z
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
    return 480 - (normalized * 460);
  }, [pitch]);

  const activeColor = floorColors[currentRegister] || '#8BF9F5';

  return (
    <div className="w-full" role="img" aria-label={`Vocal resonance map showing ${isActive ? `active ${currentRegister} register` : 'vocal registers on anatomical cross-section'}`}>
      <div className="relative mb-4">
        <svg
          viewBox="0 0 530 510"
          className="w-full h-auto"
          style={{ maxWidth: '530px', margin: '0 auto', display: 'block' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(190, 200, 215, 0.14)" />
              <stop offset="40%" stopColor="rgba(170, 180, 200, 0.09)" />
              <stop offset="100%" stopColor="rgba(150, 160, 180, 0.05)" />
            </linearGradient>
            <linearGradient id="outlineStroke" x1="0.3" y1="0" x2="0.7" y2="1">
              <stop offset="0%" stopColor="rgba(139, 249, 245, 0.6)" />
              <stop offset="50%" stopColor="rgba(139, 249, 245, 0.35)" />
              <stop offset="100%" stopColor="rgba(139, 249, 245, 0.15)" />
            </linearGradient>
            <linearGradient id="sinusFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(100, 180, 220, 0.35)" />
              <stop offset="100%" stopColor="rgba(80, 160, 200, 0.2)" />
            </linearGradient>
            <linearGradient id="nasalFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(239, 130, 150, 0.55)" />
              <stop offset="100%" stopColor="rgba(220, 110, 130, 0.35)" />
            </linearGradient>
            <linearGradient id="maxSinusFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(180, 140, 200, 0.35)" />
              <stop offset="100%" stopColor="rgba(160, 120, 180, 0.2)" />
            </linearGradient>
            <linearGradient id="pharynxFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(245, 150, 100, 0.5)" />
              <stop offset="100%" stopColor="rgba(225, 130, 85, 0.35)" />
            </linearGradient>
            <linearGradient id="larynxFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 210, 120, 0.5)" />
              <stop offset="100%" stopColor="rgba(240, 190, 100, 0.35)" />
            </linearGradient>
            <linearGradient id="tracheaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(225, 170, 150, 0.45)" />
              <stop offset="100%" stopColor="rgba(205, 150, 130, 0.3)" />
            </linearGradient>
            <linearGradient id="lungGradL" x1="0.8" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(245, 160, 170, 0.35)" />
              <stop offset="100%" stopColor="rgba(225, 140, 150, 0.15)" />
            </linearGradient>
            <linearGradient id="lungGradR" x1="0.2" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(245, 160, 170, 0.35)" />
              <stop offset="100%" stopColor="rgba(225, 140, 150, 0.15)" />
            </linearGradient>
            <linearGradient id="headZone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(78, 205, 196, 0.22)" />
              <stop offset="100%" stopColor="rgba(78, 205, 196, 0.04)" />
            </linearGradient>
            <linearGradient id="mixZone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 215, 0, 0.18)" />
              <stop offset="100%" stopColor="rgba(255, 215, 0, 0.04)" />
            </linearGradient>
            <linearGradient id="chestZone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 139, 61, 0.18)" />
              <stop offset="100%" stopColor="rgba(255, 139, 61, 0.04)" />
            </linearGradient>
            <linearGradient id="sternumGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(210, 220, 230, 0.3)" />
              <stop offset="100%" stopColor="rgba(190, 200, 210, 0.15)" />
            </linearGradient>
            <filter id="orgGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="zGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="18" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="sGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="lGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <clipPath id="bodyClip"><path d={BODY_PATH} /></clipPath>
          </defs>

          <path d={BODY_PATH} fill="url(#skinGrad)" />

          <g clipPath="url(#bodyClip)">
            {isActive && activeZones.map(zone => (
              <rect
                key={zone.id + '-z'}
                x="20" y={zone.yStart}
                width="420" height={zone.yEnd - zone.yStart}
                fill={zone.color}
                opacity={zone.register === currentRegister ? 0.18 : 0.06}
                filter="url(#zGlow)"
                className={zone.register === currentRegister ? 'animate-zone-pulse' : ''}
              />
            ))}

            {!isActive && (
              <>
                <rect x="20" y="18" width="420" height="137" fill="url(#headZone)" />
                <rect x="20" y="155" width="420" height="105" fill="url(#mixZone)" />
                <rect x="20" y="260" width="420" height="220" fill="url(#chestZone)" />
              </>
            )}
          </g>

          <path d={BODY_PATH} fill="none" stroke="url(#outlineStroke)" strokeWidth="1.8" strokeLinejoin="round" />

          <g opacity="0.3" stroke="rgba(139,249,245,0.7)" fill="none" strokeWidth="0.6">
            <ellipse cx={CX-16} cy={82} rx="9" ry="7" />
            <ellipse cx={CX+16} cy={82} rx="9" ry="7" />
            <circle cx={CX-16} cy={82} r="3" fill="rgba(139,249,245,0.06)" stroke="none" />
            <circle cx={CX+16} cy={82} r="3" fill="rgba(139,249,245,0.06)" stroke="none" />
          </g>
          <g opacity="0.22" stroke="rgba(139,249,245,0.6)" fill="none" strokeWidth="0.5">
            <path d={`M ${CX-8} 72 Q ${CX-14} 71, ${CX-20} 73 Q ${CX-25} 76, ${CX-26} 79`} />
            <path d={`M ${CX+8} 72 Q ${CX+14} 71, ${CX+20} 73 Q ${CX+25} 76, ${CX+26} 79`} />
          </g>
          <g opacity="0.2" stroke="rgba(139,249,245,0.5)" fill="none" strokeWidth="0.5">
            <path d={`M ${CX-6} 108 Q ${CX} 112, ${CX+6} 108`} />
          </g>
          <g opacity="0.2" stroke="rgba(139,249,245,0.5)" fill="none" strokeWidth="0.4">
            <path d={`M ${CX} 92 L ${CX} 104`} />
            <path d={`M ${CX-3} 100 Q ${CX} 104, ${CX+3} 100`} />
          </g>

          <g filter="url(#orgGlow)">
            <ellipse cx={CX-18} cy={58} rx="14" ry="8"
              fill="url(#sinusFill)"
              stroke="rgba(100, 190, 230, 0.5)"
              strokeWidth="0.7"
            />
            <ellipse cx={CX+18} cy={58} rx="14" ry="8"
              fill="url(#sinusFill)"
              stroke="rgba(100, 190, 230, 0.5)"
              strokeWidth="0.7"
            />
            <line x1={CX-18} y1={52} x2={CX-18} y2={64} stroke="rgba(120,200,240,0.25)" strokeWidth="0.4" />
            <line x1={CX+18} y1={52} x2={CX+18} y2={64} stroke="rgba(120,200,240,0.25)" strokeWidth="0.4" />
          </g>

          <g filter="url(#orgGlow)">
            <path
              d={`M ${CX-8} 82 L ${CX-10} 92 Q ${CX-12} 106, ${CX-6} 110 L ${CX} 112 L ${CX+6} 110 Q ${CX+12} 106, ${CX+10} 92 L ${CX+8} 82`}
              fill="url(#nasalFill)"
              stroke="rgba(239, 140, 160, 0.5)"
              strokeWidth="0.7"
            />
            <line x1={CX} y1={85} x2={CX} y2={110} stroke="rgba(255,170,180,0.35)" strokeWidth="0.4" />
            <path d={`M ${CX-6} 94 Q ${CX} 96, ${CX+6} 94`} fill="none" stroke="rgba(255,170,180,0.25)" strokeWidth="0.4" />
            <path d={`M ${CX-5} 102 Q ${CX} 104, ${CX+5} 102`} fill="none" stroke="rgba(255,170,180,0.25)" strokeWidth="0.4" />
          </g>

          <g filter="url(#orgGlow)">
            <ellipse cx={CX-32} cy={100} rx="18" ry="12"
              fill="url(#maxSinusFill)"
              stroke="rgba(180, 150, 210, 0.4)"
              strokeWidth="0.7"
            />
            <ellipse cx={CX+32} cy={100} rx="18" ry="12"
              fill="url(#maxSinusFill)"
              stroke="rgba(180, 150, 210, 0.4)"
              strokeWidth="0.7"
            />
            <path d={`M ${CX-38} 95 Q ${CX-32} 98, ${CX-26} 95`} fill="none" stroke="rgba(190,160,220,0.25)" strokeWidth="0.4" />
            <path d={`M ${CX+26} 95 Q ${CX+32} 98, ${CX+38} 95`} fill="none" stroke="rgba(190,160,220,0.25)" strokeWidth="0.4" />
          </g>

          <g filter="url(#orgGlow)">
            <path
              d={`M ${CX-14} 155 Q ${CX-18} 160, ${CX-18} 170 L ${CX-16} 200 Q ${CX-14} 210, ${CX} 215 Q ${CX+14} 210, ${CX+16} 200 L ${CX+18} 170 Q ${CX+18} 160, ${CX+14} 155 Z`}
              fill="url(#pharynxFill)"
              stroke="rgba(245, 165, 120, 0.5)"
              strokeWidth="0.8"
            />
            <path d={`M ${CX-10} 165 Q ${CX} 172, ${CX+10} 165`} fill="none" stroke="rgba(255,180,140,0.3)" strokeWidth="0.4" />
            <path d={`M ${CX-8} 180 Q ${CX} 186, ${CX+8} 180`} fill="none" stroke="rgba(255,180,140,0.25)" strokeWidth="0.4" />
            <path d={`M ${CX-6} 195 Q ${CX} 200, ${CX+6} 195`} fill="none" stroke="rgba(255,180,140,0.2)" strokeWidth="0.4" />
          </g>

          <g filter="url(#orgGlow)">
            <path
              d={`M ${CX-20} 220 Q ${CX-24} 225, ${CX-24} 232 Q ${CX-24} 240, ${CX-18} 245 L ${CX} 250 L ${CX+18} 245 Q ${CX+24} 240, ${CX+24} 232 Q ${CX+24} 225, ${CX+20} 220 Z`}
              fill="url(#larynxFill)"
              stroke="rgba(255, 220, 130, 0.55)"
              strokeWidth="0.9"
            />
            <ellipse cx={CX-8} cy={234} rx="6" ry="3.5"
              fill="rgba(255, 230, 160, 0.45)"
              stroke="rgba(255, 240, 180, 0.6)"
              strokeWidth="0.7"
            />
            <ellipse cx={CX+8} cy={234} rx="6" ry="3.5"
              fill="rgba(255, 230, 160, 0.45)"
              stroke="rgba(255, 240, 180, 0.6)"
              strokeWidth="0.7"
            />
            <line x1={CX-2} y1={232} x2={CX+2} y2={232} stroke="rgba(255,245,190,0.5)" strokeWidth="0.6" />
            <path d={`M ${CX-10} 242 Q ${CX} 246, ${CX+10} 242`} fill="none" stroke="rgba(255,230,150,0.35)" strokeWidth="0.5" />
          </g>

          <g filter="url(#orgGlow)">
            <path
              d={`M ${CX-10} 255 Q ${CX-12} 260, ${CX-12} 270 L ${CX-10} 320 Q ${CX-8} 328, ${CX} 330 Q ${CX+8} 328, ${CX+10} 320 L ${CX+12} 270 Q ${CX+12} 260, ${CX+10} 255`}
              fill="url(#tracheaFill)"
              stroke="rgba(225, 180, 160, 0.45)"
              strokeWidth="0.8"
            />
            {[0,1,2,3,4,5,6,7].map(i => (
              <path
                key={'tr-' + i}
                d={`M ${CX-11} ${262 + i * 8.5} Q ${CX} ${265 + i * 8.5}, ${CX+11} ${262 + i * 8.5}`}
                fill="none"
                stroke="rgba(235, 200, 180, 0.35)"
                strokeWidth="0.5"
              />
            ))}
          </g>

          <g filter="url(#orgGlow)">
            <path
              d={`M ${CX-10} 330 Q ${CX-30} 338, ${CX-55} 352 Q ${CX-85} 370, ${CX-100} 395 Q ${CX-110} 418, ${CX-105} 440 Q ${CX-98} 458, ${CX-80} 462 Q ${CX-60} 465, ${CX-38} 452 Q ${CX-18} 438, ${CX-10} 415 Q ${CX-6} 400, ${CX-8} 375 Z`}
              fill="url(#lungGradL)"
              stroke="rgba(245, 165, 175, 0.35)"
              strokeWidth="0.7"
            />
            <path d={`M ${CX-12} 335 Q ${CX-50} 358, ${CX-75} 390`} stroke="rgba(245,175,185,0.2)" strokeWidth="0.5" fill="none" />
            <path d={`M ${CX-20} 350 Q ${CX-55} 372, ${CX-85} 410`} stroke="rgba(245,175,185,0.15)" strokeWidth="0.4" fill="none" />
            <path d={`M ${CX-28} 365 Q ${CX-60} 385, ${CX-90} 430`} stroke="rgba(245,175,185,0.12)" strokeWidth="0.4" fill="none" />
          </g>

          <g filter="url(#orgGlow)">
            <path
              d={`M ${CX+10} 330 Q ${CX+30} 338, ${CX+55} 352 Q ${CX+85} 370, ${CX+100} 395 Q ${CX+110} 418, ${CX+105} 440 Q ${CX+98} 458, ${CX+80} 462 Q ${CX+60} 465, ${CX+38} 452 Q ${CX+18} 438, ${CX+10} 415 Q ${CX+6} 400, ${CX+8} 375 Z`}
              fill="url(#lungGradR)"
              stroke="rgba(245, 165, 175, 0.35)"
              strokeWidth="0.7"
            />
            <path d={`M ${CX+12} 335 Q ${CX+50} 358, ${CX+75} 390`} stroke="rgba(245,175,185,0.2)" strokeWidth="0.5" fill="none" />
            <path d={`M ${CX+20} 350 Q ${CX+55} 372, ${CX+85} 410`} stroke="rgba(245,175,185,0.15)" strokeWidth="0.4" fill="none" />
            <path d={`M ${CX+28} 365 Q ${CX+60} 385, ${CX+90} 430`} stroke="rgba(245,175,185,0.12)" strokeWidth="0.4" fill="none" />
          </g>

          <g opacity="0.2">
            <path
              d={`M ${CX-6} 300 L ${CX-8} 460 Q ${CX} 465, ${CX+8} 460 L ${CX+6} 300 Z`}
              fill="url(#sternumGrad)"
              stroke="rgba(210, 220, 230, 0.3)"
              strokeWidth="0.6"
            />
          </g>

          <g opacity="0.18" clipPath="url(#bodyClip)">
            {[0,1,2,3,4,5,6,7,8,9,10].map(i => {
              const y = 310 + i * 15;
              const w = 55 + i * 10;
              return (
                <path
                  key={'rib-' + i}
                  d={`M ${CX-8} ${y} Q ${CX - w} ${y + 8}, ${CX - w - 15} ${y + 20} M ${CX+8} ${y} Q ${CX + w} ${y + 8}, ${CX + w + 15} ${y + 20}`}
                  fill="none"
                  stroke="rgba(200, 210, 225, 0.5)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              );
            })}
          </g>

          <g opacity="0.22" clipPath="url(#bodyClip)">
            {[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(i => {
              const y = 140 + i * 22;
              return (
                <rect
                  key={'v-' + i}
                  x={CX-8} y={y}
                  width="16" height="16"
                  rx="3" ry="3"
                  fill="rgba(200, 210, 220, 0.15)"
                  stroke="rgba(200, 210, 220, 0.2)"
                  strokeWidth="0.5"
                />
              );
            })}
          </g>

          {isActive && pitchY !== null && (
            <g>
              <line x1="40" y1={pitchY} x2={CX+170} y2={pitchY} stroke={activeColor} strokeWidth="1.5" strokeDasharray="6,4" opacity="0.45" />
              <rect x={CX+175} y={pitchY - 12} width="54" height="24" rx="8" fill={activeColor} opacity="0.15" stroke={activeColor} strokeWidth="0.5" strokeOpacity="0.3" />
              <text x={CX+202} y={pitchY + 4} textAnchor="middle" fill={activeColor} fontSize="10" fontWeight="700" fontFamily="Inter, system-ui, sans-serif">{Math.round(pitch)}Hz</text>
            </g>
          )}

          {registerZones
            .filter(z => z.register !== 'Vocal Fry' && z.register !== 'Chest-Mix' && z.register !== 'Mix-Head')
            .map(zone => {
              const isZoneActive = isActive && activeZones.some(az => az.id === zone.id);
              const midY = (zone.yStart + zone.yEnd) / 2;
              const op = isZoneActive ? 1 : 0.5;
              return (
                <g key={zone.id + '-lbl'}>
                  <rect
                    x="2" y={zone.yStart + 2}
                    width="5" height={zone.yEnd - zone.yStart - 4}
                    rx="2.5"
                    fill={zone.color}
                    opacity={isZoneActive ? 0.85 : 0.25}
                    filter={isZoneActive ? "url(#sGlow)" : undefined}
                  />
                  <text
                    x="14" y={midY + 3}
                    fill={zone.color}
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="Inter, system-ui, sans-serif"
                    opacity={op}
                    style={{ letterSpacing: '0.03em' }}
                  >
                    {zone.label.toUpperCase()}
                  </text>
                  {zone.desc && (
                    <text
                      x="14" y={midY + 16}
                      fill={zone.color}
                      fontSize="7.5"
                      fontWeight="500"
                      fontFamily="Inter, system-ui, sans-serif"
                      opacity={op * 0.55}
                    >
                      {zone.desc}
                    </text>
                  )}
                </g>
              );
          })}

          {anatomicalLabels.map((lm) => {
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

            const labelX = 410;
            const color = isLmActive ? activeColor : 'rgba(200, 210, 220, 0.7)';
            const textOp = isLmActive ? 1 : 0.5;

            return (
              <g key={lm.name} filter={isLmActive ? "url(#lGlow)" : undefined}>
                <circle cx={lm.dotX} cy={lm.y} r={isLmActive ? 3.5 : 2} fill={color} opacity={isLmActive ? 0.9 : 0.4} />
                {isLmActive && (
                  <circle cx={lm.dotX} cy={lm.y} r="7" fill="none" stroke={activeColor} strokeWidth="0.6" opacity="0.35" className="animate-breathe" />
                )}
                <line x1={lm.dotX + 5} y1={lm.y} x2={labelX - 4} y2={lm.y} stroke={color} strokeWidth="0.5" opacity={textOp * 0.4} strokeDasharray="2,2" />
                <text
                  x={labelX} y={lm.y + 1}
                  fill={color}
                  fontSize="9.5"
                  fontWeight={isLmActive ? '700' : '500'}
                  fontFamily="Inter, system-ui, sans-serif"
                  opacity={textOp}
                  style={{ letterSpacing: '0.03em' }}
                >
                  {lm.name.toUpperCase()}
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
        <h4 className="font-bold text-[var(--brand-text)] mb-3 text-center text-xs tracking-wider" style={{ textTransform: 'uppercase', letterSpacing: '0.12em' }}>Vocal Frequency Placements</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Chest Voice', color: '#FF8B3D', range: '80 - 250 Hz', icon: '1.' },
            { name: 'Mix Voice', color: '#FFD700', range: '250 - 500 Hz', icon: '2.' },
            { name: 'Head Voice', color: '#4ECDC4', range: '500 - 1000 Hz', icon: '3.' },
            { name: 'Whistle', color: '#A855F7', range: '1000+ Hz', icon: '4.' },
          ].map(item => (
            <div
              key={item.name}
              className="flex items-center space-x-2.5 p-2.5 rounded-xl"
              style={{
                background: `linear-gradient(135deg, ${item.color}0A, ${item.color}03)`,
                border: `1px solid ${item.color}20`,
              }}
              role="listitem"
            >
              <div
                className="w-3.5 h-8 rounded-full flex-shrink-0"
                style={{
                  background: `linear-gradient(to bottom, ${item.color}, ${item.color}50)`,
                  boxShadow: `0 0 12px ${item.color}35`,
                }}
                aria-hidden="true"
              />
              <div>
                <div className="text-[var(--brand-text)] font-semibold text-xs">{item.icon} {item.name}</div>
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
