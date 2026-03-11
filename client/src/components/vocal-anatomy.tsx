import { useMemo } from 'react';

interface VocalAnatomyProps {
  currentRegister?: string;
  pitch?: number;
  isActive?: boolean;
}

const floorColors = {
  'Vocal Fry': '#FF4444',
  'Chest': '#FF8B3D',
  'Chest-Mix': '#FFAB5E',
  'Mixed': '#FFD700',
  'Mix-Head': '#89DFD8',
  'Head': '#4ECDC4',
  'Whistle': '#A855F7',
};

const registerZones = [
  { id: 'whistle', register: 'Whistle', label: 'Whistle Register', desc: 'Crown resonance', color: '#A855F7', yStart: 28, yEnd: 65 },
  { id: 'head', register: 'Head', label: 'Head Voice', desc: 'Sinuses & upper cranium', color: '#4ECDC4', yStart: 65, yEnd: 115 },
  { id: 'mixHead', register: 'Mix-Head', label: 'Passaggio', desc: 'Transition zone', color: '#89DFD8', yStart: 115, yEnd: 140 },
  { id: 'mixed', register: 'Mixed', label: 'Mixed Voice', desc: 'Pharynx & nasal passage', color: '#FFD700', yStart: 140, yEnd: 195 },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Passaggio', desc: 'Transition zone', color: '#FFAB5E', yStart: 195, yEnd: 220 },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', desc: 'Chest cavity resonance', color: '#FF8B3D', yStart: 220, yEnd: 310 },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', desc: 'Vocal fold vibration', color: '#FF4444', yStart: 195, yEnd: 220 },
];

const anatomicalLandmarks = [
  { name: 'Crown', y: 40, x: 220 },
  { name: 'Sinuses', y: 85, x: 220 },
  { name: 'Nasal Cavity', y: 110, x: 218 },
  { name: 'Pharynx', y: 155, x: 190 },
  { name: 'Larynx', y: 190, x: 180 },
  { name: 'Vocal Folds', y: 205, x: 175 },
  { name: 'Trachea', y: 235, x: 170 },
  { name: 'Chest Cavity', y: 285, x: 170 },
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
    const minPitch = 80;
    const maxPitch = 1200;
    const normalized = Math.max(0, Math.min(1, (pitch - minPitch) / (maxPitch - minPitch)));
    return 310 - (normalized * 280);
  }, [pitch]);

  const activeColor = floorColors[currentRegister as keyof typeof floorColors] || '#8BF9F5';

  return (
    <div className="w-full" role="img" aria-label={`Vocal anatomy diagram showing ${isActive ? `active ${currentRegister} register` : 'vocal registers'}`}>
      <div className="relative mb-4">
        <svg
          viewBox="0 0 320 380"
          className="w-full h-auto"
          style={{ maxWidth: '380px', margin: '0 auto', display: 'block' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="skinGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(200, 180, 165, 0.12)" />
              <stop offset="100%" stopColor="rgba(180, 160, 145, 0.06)" />
            </linearGradient>
            <linearGradient id="bodyOutline" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(232, 234, 237, 0.35)" />
              <stop offset="100%" stopColor="rgba(232, 234, 237, 0.15)" />
            </linearGradient>
            <radialGradient id="chestShading" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="rgba(200, 180, 165, 0.08)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            <filter id="zoneglow">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="softglow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id="bodyClip">
              <path d="
                M 160 25
                C 175 25, 195 35, 198 55
                C 200 70, 200 85, 197 100
                C 196 108, 200 112, 202 118
                L 204 125
                C 206 128, 204 132, 200 134
                C 196 137, 192 138, 190 140
                L 188 145
                C 185 150, 184 155, 183 160
                C 182 168, 180 175, 178 182
                L 176 195
                C 174 200, 173 205, 172 210
                L 170 225
                C 168 235, 166 245, 175 255
                C 185 265, 210 275, 230 285
                C 245 292, 255 300, 258 315
                L 260 380
                L 60 380
                L 62 315
                C 65 300, 75 292, 90 285
                C 110 275, 135 265, 145 255
                C 154 245, 152 235, 150 225
                L 148 210
                C 147 205, 146 200, 144 195
                L 142 182
                C 140 175, 138 168, 137 160
                C 136 155, 135 150, 132 145
                L 130 140
                C 128 138, 124 137, 120 134
                C 116 132, 114 128, 116 125
                L 118 118
                C 120 112, 124 108, 123 100
                C 120 85, 120 70, 122 55
                C 125 35, 145 25, 160 25 Z
              " />
            </clipPath>
          </defs>

          <g clipPath="url(#bodyClip)">
            {isActive && activeZones.map(zone => (
              <rect
                key={zone.id}
                x="60"
                y={zone.yStart}
                width="200"
                height={zone.yEnd - zone.yStart}
                fill={zone.color}
                opacity={zone.register === currentRegister ? 0.2 : 0.08}
                filter="url(#zoneglow)"
                className={zone.register === currentRegister ? 'animate-zone-pulse' : ''}
              />
            ))}
          </g>

          <path
            d="
              M 160 25
              C 175 25, 195 35, 198 55
              C 200 70, 200 85, 197 100
              C 196 108, 200 112, 202 118
              L 204 125
              C 206 128, 204 132, 200 134
              C 196 137, 192 138, 190 140
              L 188 145
              C 185 150, 184 155, 183 160
              C 182 168, 180 175, 178 182
              L 176 195
              C 174 200, 173 205, 172 210
              L 170 225
              C 168 235, 166 245, 175 255
              C 185 265, 210 275, 230 285
              C 245 292, 255 300, 258 315
              L 260 350
            "
            fill="none"
            stroke="url(#bodyOutline)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="
              M 160 25
              C 145 25, 125 35, 122 55
              C 120 70, 120 85, 123 100
              C 124 108, 120 112, 118 118
              L 116 125
              C 114 128, 116 132, 120 134
              C 124 137, 128 138, 130 140
              L 132 145
              C 135 150, 136 155, 137 160
              C 138 168, 140 175, 142 182
              L 144 195
              C 146 200, 147 205, 148 210
              L 150 225
              C 152 235, 154 245, 145 255
              C 135 265, 110 275, 90 285
              C 75 292, 65 300, 62 315
              L 60 350
            "
            fill="none"
            stroke="url(#bodyOutline)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          <ellipse cx="175" cy="60" rx="8" ry="5" fill="none" stroke="rgba(232,234,237,0.12)" strokeWidth="0.8" />
          <ellipse cx="145" cy="60" rx="8" ry="5" fill="none" stroke="rgba(232,234,237,0.12)" strokeWidth="0.8" />

          <path d="M 150 78 Q 160 85, 170 78" fill="none" stroke="rgba(232,234,237,0.15)" strokeWidth="0.8" />
          <line x1="160" y1="68" x2="160" y2="78" stroke="rgba(232,234,237,0.1)" strokeWidth="0.8" />

          <path d="M 152 95 Q 160 100, 168 95" fill="none" stroke="rgba(232,234,237,0.1)" strokeWidth="0.8" />

          <g opacity="0.12" stroke="rgba(232,234,237,1)" strokeWidth="0.6" fill="none">
            <path d="M 160 110 Q 158 115, 155 118 Q 152 122, 150 126" />
            <path d="M 160 110 Q 162 115, 165 118 Q 168 122, 170 126" />
            <ellipse cx="155" cy="108" rx="4" ry="5" />
            <ellipse cx="165" cy="108" rx="4" ry="5" />
          </g>

          <g opacity="0.12" stroke="rgba(232,234,237,1)" strokeWidth="0.5" fill="none">
            <ellipse cx="160" cy="158" rx="6" ry="3" />
            <line x1="160" y1="155" x2="160" y2="140" strokeDasharray="2,2" />
          </g>

          <g opacity="0.1" stroke="rgba(232,234,237,1)" strokeWidth="0.5" fill="none">
            <ellipse cx="160" cy="200" rx="8" ry="3" />
            <line x1="152" y1="200" x2="155" y2="197" />
            <line x1="168" y1="200" x2="165" y2="197" />
          </g>

          <g opacity="0.08" stroke="rgba(232,234,237,1)" strokeWidth="0.4" fill="none">
            <path d="M 120 280 Q 140 265, 160 270 Q 180 275, 200 280" />
            <path d="M 125 295 Q 145 280, 160 285 Q 175 290, 195 295" />
            <path d="M 130 310 Q 150 295, 160 300 Q 170 305, 190 310" />
            <path d="M 135 325 Q 150 312, 160 315 Q 170 318, 185 325" />
          </g>

          {isActive && pitchY !== null && (
            <g>
              <line
                x1="50"
                y1={pitchY}
                x2="270"
                y2={pitchY}
                stroke={activeColor}
                strokeWidth="1.5"
                strokeDasharray="6,4"
                opacity="0.6"
              />
              <rect
                x="42"
                y={pitchY - 10}
                width="48"
                height="20"
                rx="6"
                fill={activeColor}
                opacity="0.15"
              />
              <text
                x="66"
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
              (landmark.name === 'Sinuses' && (currentRegister === 'Head' || currentRegister === 'Mix-Head')) ||
              (landmark.name === 'Nasal Cavity' && (currentRegister === 'Mixed' || currentRegister === 'Mix-Head')) ||
              (landmark.name === 'Pharynx' && (currentRegister === 'Mixed' || currentRegister === 'Chest-Mix')) ||
              (landmark.name === 'Larynx' && currentRegister !== 'Whistle') ||
              (landmark.name === 'Vocal Folds' && (currentRegister === 'Vocal Fry' || currentRegister === 'Chest' || currentRegister === 'Chest-Mix')) ||
              (landmark.name === 'Trachea' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry')) ||
              (landmark.name === 'Chest Cavity' && (currentRegister === 'Chest' || currentRegister === 'Vocal Fry'));

            if (!isLandmarkActive) return null;

            return (
              <g key={landmark.name} filter="url(#softglow)">
                <circle
                  cx={landmark.x}
                  cy={landmark.y}
                  r="3.5"
                  fill={activeColor}
                  opacity="0.9"
                />
                <circle
                  cx={landmark.x}
                  cy={landmark.y}
                  r="7"
                  fill="none"
                  stroke={activeColor}
                  strokeWidth="1"
                  opacity="0.4"
                  className="animate-breathe"
                />
                <text
                  x={landmark.x > 180 ? landmark.x + 14 : landmark.x - 14}
                  y={landmark.y + 3}
                  textAnchor={landmark.x > 180 ? 'start' : 'end'}
                  fill={activeColor}
                  fontSize="9"
                  fontWeight="500"
                  fontFamily="Inter, system-ui, sans-serif"
                  opacity="0.9"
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
                    x1="260"
                    y1={midY}
                    x2="275"
                    y2={midY}
                    stroke={isZoneActive ? zone.color : 'rgba(232,234,237,0.15)'}
                    strokeWidth="1"
                  />
                  <circle
                    cx="280"
                    cy={midY}
                    r="3"
                    fill={isZoneActive ? zone.color : 'rgba(232,234,237,0.12)'}
                  />
                  <text
                    x="290"
                    y={midY + 3}
                    fill={isZoneActive ? zone.color : '#9CA3AF'}
                    fontSize="9"
                    fontWeight={isZoneActive ? '600' : '400'}
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {zone.label}
                  </text>
                </g>
              );
          })}
        </svg>
      </div>

      <div className="ios-glass-dark rounded-xl p-4" role="list" aria-label="Vocal register legend">
        <h4 className="sf-pro-display font-semibold text-[var(--brand-text)] mb-3 text-center text-sm">Vocal Registers</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Chest Voice', color: '#FF8B3D', desc: 'Chest cavity' },
            { name: 'Mixed Voice', color: '#FFD700', desc: 'Pharynx & nasal' },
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
                className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}40` }}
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
