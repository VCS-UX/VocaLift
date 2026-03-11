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
  { id: 'whistle', register: 'Whistle', label: 'Whistle', desc: 'Crown resonance', color: '#A855F7', yStart: 52, yEnd: 80 },
  { id: 'head', register: 'Head', label: 'Head Voice', desc: 'Sinuses & cranium', color: '#4ECDC4', yStart: 80, yEnd: 135 },
  { id: 'mixHead', register: 'Mix-Head', label: 'Passaggio', desc: 'Upper transition', color: '#89DFD8', yStart: 135, yEnd: 158 },
  { id: 'mixed', register: 'Mixed', label: 'Mixed Voice', desc: 'Pharynx & nasal', color: '#FFD700', yStart: 158, yEnd: 210 },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Passaggio', desc: 'Lower transition', color: '#FFAB5E', yStart: 210, yEnd: 235 },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', desc: 'Chest cavity', color: '#FF8B3D', yStart: 235, yEnd: 380 },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', desc: 'Vocal fold vibration', color: '#FF4444', yStart: 210, yEnd: 240 },
];

const anatomicalLandmarks = [
  { name: 'Crown', y: 58, x: 200 },
  { name: 'Frontal Sinus', y: 90, x: 200 },
  { name: 'Nasal Cavity', y: 120, x: 200 },
  { name: 'Soft Palate', y: 142, x: 200 },
  { name: 'Pharynx', y: 170, x: 200 },
  { name: 'Epiglottis', y: 192, x: 200 },
  { name: 'Larynx', y: 215, x: 200 },
  { name: 'Vocal Folds', y: 228, x: 200 },
  { name: 'Trachea', y: 260, x: 200 },
  { name: 'Bronchi', y: 295, x: 200 },
  { name: 'Lungs', y: 330, x: 200 },
];

const BODY_SILHOUETTE = `
  M 200 55
  C 220 55, 237 62, 240 80
  C 243 95, 243 108, 240 120
  C 238 130, 235 137, 230 142
  C 227 147, 224 148, 222 150
  C 220 153, 219 155, 218 158
  L 217 165
  C 216 170, 215 175, 215 180
  C 215 186, 214 192, 213 198
  C 212 204, 212 208, 212 212
  C 212 218, 213 222, 214 228
  C 215 234, 218 240, 225 248
  C 240 260, 265 270, 285 278
  C 300 284, 310 290, 318 298
  C 325 305, 330 315, 332 325
  L 335 390
  C 335 395, 333 400, 328 400
  L 72 400
  C 67 400, 65 395, 65 390
  L 68 325
  C 70 315, 75 305, 82 298
  C 90 290, 100 284, 115 278
  C 135 270, 160 260, 175 248
  C 182 240, 185 234, 186 228
  C 187 222, 188 218, 188 212
  C 188 208, 188 204, 187 198
  C 186 192, 185 186, 185 180
  C 185 175, 184 170, 183 165
  L 182 158
  C 181 155, 180 153, 178 150
  C 176 148, 173 147, 170 142
  C 165 137, 162 130, 160 120
  C 157 108, 157 95, 160 80
  C 163 62, 180 55, 200 55 Z
`;

const BODY_RIGHT_HALF = `
  M 200 55
  C 220 55, 237 62, 240 80
  C 243 95, 243 108, 240 120
  C 238 130, 235 137, 230 142
  C 227 147, 224 148, 222 150
  C 220 153, 219 155, 218 158
  L 217 165
  C 216 170, 215 175, 215 180
  C 215 186, 214 192, 213 198
  C 212 204, 212 208, 212 212
  C 212 218, 213 222, 214 228
  C 215 234, 218 240, 225 248
  C 240 260, 265 270, 285 278
  C 300 284, 310 290, 318 298
  C 325 305, 330 315, 332 325
  L 335 400
  L 200 400
  Z
`;

const BODY_LEFT_HALF = `
  M 200 55
  C 180 55, 163 62, 160 80
  C 157 95, 157 108, 160 120
  C 162 130, 165 137, 170 142
  C 173 147, 176 148, 178 150
  C 180 153, 181 155, 182 158
  L 183 165
  C 184 170, 185 175, 185 180
  C 185 186, 186 192, 187 198
  C 188 204, 188 208, 188 212
  C 188 218, 187 222, 186 228
  C 185 234, 182 240, 175 248
  C 160 260, 135 270, 115 278
  C 100 284, 90 290, 82 298
  C 75 305, 70 315, 68 325
  L 65 400
  L 200 400
  Z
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
    const minPitch = 80;
    const maxPitch = 1200;
    const normalized = Math.max(0, Math.min(1, (pitch - minPitch) / (maxPitch - minPitch)));
    return 380 - (normalized * 320);
  }, [pitch]);

  const activeColor = floorColors[currentRegister] || '#8BF9F5';

  return (
    <div className="w-full" role="img" aria-label={`Vocal resonance map showing ${isActive ? `active ${currentRegister} register` : 'vocal registers on an androgynous human torso'}`}>
      <div className="relative mb-4">
        <svg
          viewBox="0 0 400 430"
          className="w-full h-auto"
          style={{ maxWidth: '400px', margin: '0 auto', display: 'block' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="skinTone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(180, 170, 160, 0.07)" />
              <stop offset="50%" stopColor="rgba(170, 160, 150, 0.05)" />
              <stop offset="100%" stopColor="rgba(160, 150, 140, 0.03)" />
            </linearGradient>

            <linearGradient id="outlineGrad" x1="0.3" y1="0" x2="0.7" y2="1">
              <stop offset="0%" stopColor="rgba(232, 234, 237, 0.5)" />
              <stop offset="50%" stopColor="rgba(232, 234, 237, 0.3)" />
              <stop offset="100%" stopColor="rgba(232, 234, 237, 0.15)" />
            </linearGradient>

            <linearGradient id="internalGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(139, 249, 245, 0.06)" />
              <stop offset="100%" stopColor="rgba(139, 249, 245, 0.02)" />
            </linearGradient>

            <radialGradient id="headShading" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="rgba(200, 190, 180, 0.06)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>

            <radialGradient id="chestShading" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor="rgba(180, 170, 160, 0.04)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>

            <filter id="zoneglow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="softglow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="innerglow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <clipPath id="bodyClip">
              <path d={BODY_SILHOUETTE} />
            </clipPath>

            <clipPath id="rightHalf">
              <path d={BODY_RIGHT_HALF} />
            </clipPath>

            <clipPath id="leftHalf">
              <path d={BODY_LEFT_HALF} />
            </clipPath>
          </defs>

          <path d={BODY_SILHOUETTE} fill="url(#skinTone)" />

          <g clipPath="url(#bodyClip)">
            {isActive && activeZones.map(zone => (
              <g key={zone.id}>
                <rect
                  x="60"
                  y={zone.yStart}
                  width="280"
                  height={zone.yEnd - zone.yStart}
                  fill={zone.color}
                  opacity={zone.register === currentRegister ? 0.18 : 0.06}
                  filter="url(#zoneglow)"
                  className={zone.register === currentRegister ? 'animate-zone-pulse' : ''}
                />
                {zone.register === currentRegister && (
                  <>
                    <line
                      x1="60" y1={zone.yStart}
                      x2="340" y2={zone.yStart}
                      stroke={zone.color} strokeWidth="0.5" opacity="0.3"
                    />
                    <line
                      x1="60" y1={zone.yEnd}
                      x2="340" y2={zone.yEnd}
                      stroke={zone.color} strokeWidth="0.5" opacity="0.3"
                    />
                  </>
                )}
              </g>
            ))}

            <ellipse cx="200" cy="85" rx="30" ry="25" fill="url(#headShading)" />
            <ellipse cx="200" cy="320" rx="60" ry="55" fill="url(#chestShading)" />
          </g>

          <path
            d={BODY_SILHOUETTE}
            fill="none"
            stroke="url(#outlineGrad)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          <g opacity="0.18" stroke="rgba(232,234,237,1)" fill="none">
            <ellipse cx="190" cy="100" rx="5" ry="6.5" strokeWidth="0.7" />
            <ellipse cx="210" cy="100" rx="5" ry="6.5" strokeWidth="0.7" />
            <circle cx="190" cy="100" r="2" fill="rgba(232,234,237,0.08)" stroke="none" />
            <circle cx="210" cy="100" r="2" fill="rgba(232,234,237,0.08)" stroke="none" />
          </g>

          <g opacity="0.14" stroke="rgba(232,234,237,1)" fill="none">
            <path d="M 196 118 L 198 125 L 200 118 L 202 125 L 204 118" strokeWidth="0.6" />
            <path d="M 195 130 Q 200 135, 205 130" strokeWidth="0.6" />
          </g>

          <g opacity="0.12" stroke="rgba(232,234,237,1)" fill="none">
            <ellipse cx="186" cy="75" rx="10" ry="4" strokeWidth="0.5" strokeDasharray="1.5,1.5" />
            <ellipse cx="214" cy="75" rx="10" ry="4" strokeWidth="0.5" strokeDasharray="1.5,1.5" />
          </g>

          <g opacity="0.12" stroke="rgba(232,234,237,1)" fill="none">
            <path d="M 196 110 L 196 115 Q 196 118, 198 118 L 202 118 Q 204 118, 204 115 L 204 110" strokeWidth="0.5" />
            <line x1="200" y1="110" x2="200" y2="118" strokeWidth="0.3" />
          </g>

          <g opacity="0.13" stroke="rgba(232,234,237,1)" fill="none" strokeWidth="0.6">
            <path d="M 194 135 Q 190 140, 190 148 Q 190 155, 195 158" />
            <path d="M 206 135 Q 210 140, 210 148 Q 210 155, 205 158" />
            <ellipse cx="200" cy="148" rx="10" ry="12" strokeWidth="0.5" strokeDasharray="2,2" />
          </g>

          <g opacity="0.15" stroke="rgba(232,234,237,1)" fill="none" strokeWidth="0.6">
            <path d="M 195 168 Q 192 175, 192 185 Q 192 195, 200 200" />
            <path d="M 205 168 Q 208 175, 208 185 Q 208 195, 200 200" />
          </g>

          <g opacity="0.18" stroke="rgba(232,234,237,1)" fill="none">
            <path d="M 193 210 L 193 215 Q 193 220, 200 220 Q 207 220, 207 215 L 207 210" strokeWidth="0.7" />
            <path d="M 196 215 Q 200 218, 204 215" strokeWidth="0.5" />
            <line x1="200" y1="212" x2="200" y2="218" strokeWidth="0.4" strokeDasharray="1,1" />
          </g>

          <g opacity="0.15" stroke="rgba(232,234,237,1)" fill="none">
            <ellipse cx="200" cy="228" rx="5" ry="2.5" strokeWidth="0.8" />
            <line x1="195" y1="228" x2="197" y2="225" strokeWidth="0.5" />
            <line x1="205" y1="228" x2="203" y2="225" strokeWidth="0.5" />
            <path d="M 196 230 Q 200 233, 204 230" strokeWidth="0.4" />
          </g>

          <g opacity="0.12" stroke="rgba(232,234,237,1)" fill="none" strokeWidth="0.5">
            <line x1="200" y1="235" x2="200" y2="280" strokeDasharray="3,2" />
            <path d="M 198 240 L 198 275" strokeWidth="0.3" strokeDasharray="2,3" />
            <path d="M 202 240 L 202 275" strokeWidth="0.3" strokeDasharray="2,3" />

            <path d="M 200 280 Q 185 285, 170 295 Q 155 310, 145 330" strokeWidth="0.5" />
            <path d="M 200 280 Q 215 285, 230 295 Q 245 310, 255 330" strokeWidth="0.5" />
          </g>

          <g opacity="0.08" stroke="rgba(232,234,237,1)" fill="none" strokeWidth="0.4">
            <path d="M 150 300 Q 170 290, 190 295 Q 200 298, 210 295 Q 230 290, 250 300" />
            <path d="M 140 320 Q 165 305, 190 310 Q 200 312, 210 310 Q 235 305, 260 320" />
            <path d="M 135 340 Q 160 325, 190 330 Q 200 332, 210 330 Q 240 325, 265 340" />
            <path d="M 130 360 Q 155 345, 190 350 Q 200 352, 210 350 Q 245 345, 270 360" />
          </g>

          <g opacity="0.06" stroke="rgba(232,234,237,1)" fill="none" strokeWidth="0.4">
            <ellipse cx="160" cy="320" rx="40" ry="55" />
            <ellipse cx="240" cy="320" rx="40" ry="55" />
          </g>

          <g opacity="0.05" fill="rgba(232,234,237,0.03)" stroke="none">
            <ellipse cx="160" cy="320" rx="35" ry="48" />
            <ellipse cx="240" cy="320" rx="35" ry="48" />
          </g>

          <g opacity="0.06" stroke="rgba(232,234,237,1)" fill="none" strokeWidth="0.3">
            <line x1="185" y1="260" x2="180" y2="390" />
            <line x1="215" y1="260" x2="220" y2="390" />
          </g>

          <g opacity="0.1" stroke="rgba(232,234,237,1)" fill="none" strokeWidth="0.4">
            <path d="M 170 260 Q 168 265, 168 270 Q 168 275, 172 278" />
            <path d="M 230 260 Q 232 265, 232 270 Q 232 275, 228 278" />
          </g>

          {isActive && pitchY !== null && (
            <g>
              <line
                x1="55" y1={pitchY}
                x2="345" y2={pitchY}
                stroke={activeColor}
                strokeWidth="1"
                strokeDasharray="6,4"
                opacity="0.5"
              />
              <rect
                x="345"
                y={pitchY - 10}
                width="50"
                height="20"
                rx="6"
                fill={activeColor}
                opacity="0.12"
              />
              <text
                x="370"
                y={pitchY + 4}
                textAnchor="middle"
                fill={activeColor}
                fontSize="10"
                fontWeight="600"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {Math.round(pitch)}Hz
              </text>
            </g>
          )}

          {isActive && anatomicalLandmarks.map((landmark) => {
            const isLandmarkActive =
              (landmark.name === 'Crown' && (currentRegister === 'Whistle' || currentRegister === 'Head')) ||
              (landmark.name === 'Frontal Sinus' && (currentRegister === 'Head' || currentRegister === 'Mix-Head')) ||
              (landmark.name === 'Nasal Cavity' && (currentRegister === 'Head' || currentRegister === 'Mixed' || currentRegister === 'Mix-Head')) ||
              (landmark.name === 'Soft Palate' && (currentRegister === 'Mixed' || currentRegister === 'Mix-Head')) ||
              (landmark.name === 'Pharynx' && (currentRegister === 'Mixed' || currentRegister === 'Chest-Mix')) ||
              (landmark.name === 'Epiglottis' && (currentRegister === 'Mixed' || currentRegister === 'Chest-Mix')) ||
              (landmark.name === 'Larynx' && currentRegister !== 'Whistle') ||
              (landmark.name === 'Vocal Folds' && (currentRegister === 'Vocal Fry' || currentRegister === 'Chest' || currentRegister === 'Chest-Mix')) ||
              (landmark.name === 'Trachea' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (landmark.name === 'Bronchi' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (landmark.name === 'Lungs' && currentRegister === 'Chest');

            if (!isLandmarkActive) return null;

            const labelSide = landmark.x >= 200 ? 'right' : 'left';
            const labelX = labelSide === 'right' ? 46 : -46;

            return (
              <g key={landmark.name} filter="url(#softglow)">
                <circle
                  cx={landmark.x}
                  cy={landmark.y}
                  r="3"
                  fill={activeColor}
                  opacity="0.9"
                />
                <circle
                  cx={landmark.x}
                  cy={landmark.y}
                  r="6"
                  fill="none"
                  stroke={activeColor}
                  strokeWidth="0.8"
                  opacity="0.35"
                  className="animate-breathe"
                />
                <line
                  x1={landmark.x}
                  y1={landmark.y}
                  x2={landmark.x + labelX * 0.6}
                  y2={landmark.y}
                  stroke={activeColor}
                  strokeWidth="0.5"
                  opacity="0.4"
                />
                <text
                  x={landmark.x + labelX}
                  y={landmark.y + 3.5}
                  textAnchor={labelSide === 'right' ? 'start' : 'end'}
                  fill={activeColor}
                  fontSize="8.5"
                  fontWeight="500"
                  fontFamily="Inter, system-ui, sans-serif"
                  opacity="0.85"
                >
                  {landmark.name}
                </text>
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
                  <line
                    x1="42"
                    y1={midY}
                    x2="55"
                    y2={midY}
                    stroke={isZoneActive ? zone.color : 'rgba(232,234,237,0.12)'}
                    strokeWidth="0.8"
                  />
                  <circle
                    cx="38"
                    cy={midY}
                    r="2.5"
                    fill={isZoneActive ? zone.color : 'rgba(232,234,237,0.1)'}
                  />
                  <text
                    x="33"
                    y={midY + 3}
                    textAnchor="end"
                    fill={isZoneActive ? zone.color : '#9CA3AF'}
                    fontSize="8.5"
                    fontWeight={isZoneActive ? '600' : '400'}
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {zone.label}
                  </text>
                </g>
              );
          })}

          {!isActive && (
            <g opacity="0.15">
              <line x1="200" y1="55" x2="200" y2="400" stroke="rgba(139,249,245,1)" strokeWidth="0.3" strokeDasharray="4,6" />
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
            <div
              key={item.name}
              className="flex items-center space-x-2.5 p-2 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.04)' }}
              role="listitem"
            >
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.color, boxShadow: `0 0 6px ${item.color}40` }}
                aria-hidden="true"
              />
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
              <div
                className="w-2 h-2 rounded-full animate-pulse-slow"
                style={{ backgroundColor: activeColor, boxShadow: `0 0 8px ${activeColor}60` }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium" style={{ color: activeColor }}>
                Detecting: {currentRegister}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
