import { useMemo } from 'react';
import anatomyImage from '@assets/Screenshot_2026-03-10_at_6.50.24_PM_1773194280965.png';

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
  { id: 'whistle', register: 'Whistle', label: 'Whistle Register', color: '#A855F7' },
  { id: 'head', register: 'Head', label: 'Head Voice', color: '#4ECDC4', desc: 'Higher Frequencies, 500 - 1000Hz+' },
  { id: 'mixHead', register: 'Mix-Head', label: 'Upper Passaggio', color: '#89DFD8' },
  { id: 'mixed', register: 'Mixed', label: 'Mix Voice', color: '#FFD700', desc: 'Middle Frequencies, 250 - 500Hz' },
  { id: 'chestMix', register: 'Chest-Mix', label: 'Lower Passaggio', color: '#FFAB5E' },
  { id: 'chest', register: 'Chest', label: 'Chest Voice', color: '#FF8B3D', desc: 'Lower Frequencies, 80 - 250Hz' },
  { id: 'fry', register: 'Vocal Fry', label: 'Vocal Fry', color: '#FF4444', desc: '<80Hz' },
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

  const activeColor = floorColors[currentRegister] || '#8BF9F5';

  const zoneOverlays = [
    { id: 'head', top: '0%', height: '28%', color: '#4ECDC4' },
    { id: 'mixed', top: '28%', height: '18%', color: '#FFD700' },
    { id: 'chest', top: '46%', height: '54%', color: '#FF8B3D' },
  ];

  return (
    <div className="w-full" role="img" aria-label={`Vocal resonance map showing ${isActive ? `active ${currentRegister} register` : 'vocal registers on a human torso'}`}>
      <div className="relative mb-4">
        <div className="relative w-full overflow-hidden rounded-2xl" style={{ maxWidth: '560px', margin: '0 auto' }}>
          {isActive && zoneOverlays.map(zone => {
            const isActiveZone = activeZones.some(az => az.id === zone.id);
            if (!isActiveZone) return null;
            return (
              <div
                key={zone.id + '-overlay'}
                className={isActiveZone ? 'animate-zone-pulse' : ''}
                style={{
                  position: 'absolute',
                  top: zone.top,
                  left: 0,
                  right: 0,
                  height: zone.height,
                  background: `linear-gradient(180deg, ${zone.color}20 0%, ${zone.color}08 100%)`,
                  borderTop: `1px solid ${zone.color}30`,
                  borderBottom: `1px solid ${zone.color}15`,
                  zIndex: 2,
                  pointerEvents: 'none',
                }}
              />
            );
          })}

          {isActive && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                zIndex: 3,
                boxShadow: `inset 0 0 60px ${activeColor}15, inset 0 0 120px ${activeColor}08`,
              }}
            />
          )}

          <img
            src={anatomyImage}
            alt="Vocal anatomy cross-section showing frontal sinus, nasal cavity, pharynx, vocal folds, trachea, and lungs"
            className="w-full h-auto block relative"
            style={{ zIndex: 1 }}
            draggable="false"
          />

          {isActive && pitch > 0 && (
            <div
              className="absolute left-0 right-0 pointer-events-none"
              style={{
                top: `${Math.max(5, Math.min(90, 95 - ((pitch - 80) / (1200 - 80)) * 90))}%`,
                zIndex: 4,
              }}
            >
              <div className="relative w-full flex items-center">
                <div
                  className="flex-1 h-px"
                  style={{
                    background: `linear-gradient(90deg, transparent 10%, ${activeColor}60 30%, ${activeColor}60 70%, transparent 90%)`,
                  }}
                />
                <div
                  className="absolute right-3 px-2.5 py-1 rounded-lg text-xs font-bold"
                  style={{
                    backgroundColor: `${activeColor}25`,
                    color: activeColor,
                    border: `1px solid ${activeColor}30`,
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  {Math.round(pitch)}Hz
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isActive && (
        <div
          className="rounded-2xl p-4 mt-3"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderTopColor: 'rgba(255,255,255,0.12)',
          }}
        >
          <div className="flex items-center justify-center space-x-3" role="status" aria-live="polite">
            <div
              className="w-3 h-3 rounded-full animate-pulse-slow"
              style={{ backgroundColor: activeColor, boxShadow: `0 0 12px ${activeColor}60` }}
              aria-hidden="true"
            />
            <span className="text-sm font-semibold" style={{ color: activeColor }}>
              Detecting: {currentRegister}
            </span>
            {pitch > 0 && (
              <span className="text-sm font-medium" style={{ color: activeColor, opacity: 0.7 }}>
                {Math.round(pitch)}Hz
              </span>
            )}
          </div>
        </div>
      )}

      <div
        className="rounded-2xl p-4 mt-3"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderTopColor: 'rgba(255,255,255,0.12)',
        }}
        role="list"
        aria-label="Vocal frequency placement legend"
      >
        <h4
          className="font-bold text-[var(--brand-text)] mb-3 text-center text-xs"
          style={{ textTransform: 'uppercase', letterSpacing: '0.12em' }}
        >
          Vocal Frequency Placements
        </h4>
        <div className="grid grid-cols-3 gap-2">
          {[
            { name: 'Chest Voice', color: '#FF8B3D', range: '80-250Hz', num: '1' },
            { name: 'Mix Voice', color: '#FFD700', range: '250-500Hz', num: '2' },
            { name: 'Head Voice', color: '#4ECDC4', range: '500Hz+', num: '3' },
          ].map(item => {
            const isItemActive = isActive && (
              (item.name === 'Chest Voice' && (currentRegister === 'Chest' || currentRegister === 'Chest-Mix' || currentRegister === 'Vocal Fry')) ||
              (item.name === 'Mix Voice' && (currentRegister === 'Mixed' || currentRegister === 'Mix-Head' || currentRegister === 'Chest-Mix')) ||
              (item.name === 'Head Voice' && (currentRegister === 'Head' || currentRegister === 'Mix-Head' || currentRegister === 'Whistle'))
            );
            return (
              <div
                key={item.name}
                className="flex items-center space-x-2 p-2.5 rounded-xl transition-all duration-300"
                style={{
                  background: isItemActive
                    ? `linear-gradient(135deg, ${item.color}18, ${item.color}08)`
                    : `linear-gradient(135deg, ${item.color}08, ${item.color}03)`,
                  border: `1px solid ${isItemActive ? item.color + '40' : item.color + '15'}`,
                  boxShadow: isItemActive ? `0 0 20px ${item.color}15` : 'none',
                }}
                role="listitem"
              >
                <div
                  className="w-3 h-6 rounded-full flex-shrink-0"
                  style={{
                    background: `linear-gradient(to bottom, ${item.color}, ${item.color}50)`,
                    boxShadow: isItemActive ? `0 0 10px ${item.color}50` : `0 0 6px ${item.color}25`,
                  }}
                  aria-hidden="true"
                />
                <div>
                  <div className="text-[var(--brand-text)] font-semibold text-[11px]">{item.num}. {item.name}</div>
                  <div className="text-[var(--brand-text-secondary)] text-[9px] font-medium">{item.range}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
