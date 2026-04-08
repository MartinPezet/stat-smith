'use client';

import { RACES } from '@/lib/data/races';

interface RaceStepProps {
  selectedRace: string;
  onSelect: (race: string) => void;
}

export default function RaceStep({ selectedRace, onSelect }: RaceStepProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm" style={{ color: '#8A8070' }}>
        Choose your character&apos;s ancestral lineage. Each race grants unique traits and ability score bonuses.
      </p>
      <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto pr-1">
        {RACES.map((race) => (
          <button
            key={race.key}
            type="button"
            onClick={() => onSelect(race.key)}
            className="text-left p-3 rounded transition-all"
            style={{
              backgroundColor: selectedRace === race.key ? '#26231A' : '#1C1A15',
              border: `1px solid ${selectedRace === race.key ? '#C9A84C' : '#3A3528'}`,
              cursor: 'pointer',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div
                  className="text-sm font-semibold font-cinzel"
                  style={{ color: selectedRace === race.key ? '#C9A84C' : '#EDE8DC' }}
                >
                  {race.name}
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#8A8070' }}>
                  {race.description.substring(0, 80)}...
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 ml-3 flex-shrink-0">
                <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#26231A', color: '#8A8070', border: '1px solid #3A3528' }}>
                  {race.size}
                </span>
                <span className="text-xs" style={{ color: '#8A8070' }}>
                  {race.speed} ft
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {Object.entries(race.abilityBonuses).map(([ability, bonus]) => (
                <span
                  key={ability}
                  className="text-xs px-1.5 py-0.5 rounded font-mono-dice"
                  style={{ backgroundColor: '#1C1A15', color: '#C9A84C', border: '1px solid #7A6232' }}
                >
                  +{bonus} {ability.toUpperCase()}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
