'use client';

import { BACKGROUNDS } from '@/lib/data/backgrounds';
import { SKILL_MAP } from '@/lib/data/skills';

interface BackgroundStepProps {
  selectedBackground: string;
  onSelect: (bg: string) => void;
}

export default function BackgroundStep({ selectedBackground, onSelect }: BackgroundStepProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm" style={{ color: '#8A8070' }}>
        Your background provides skill proficiencies and tells the story of who your character was before adventuring.
      </p>
      <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto pr-1">
        {BACKGROUNDS.map((bg) => (
          <button
            key={bg.key}
            type="button"
            onClick={() => onSelect(bg.key)}
            className="text-left p-3 rounded transition-all"
            style={{
              backgroundColor: selectedBackground === bg.key ? '#26231A' : '#1C1A15',
              border: `1px solid ${selectedBackground === bg.key ? '#C9A84C' : '#3A3528'}`,
              cursor: 'pointer',
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-sm font-semibold font-cinzel"
                style={{ color: selectedBackground === bg.key ? '#C9A84C' : '#EDE8DC' }}
              >
                {bg.name}
              </span>
              <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#1C1A15', color: '#8A8070', border: '1px solid #3A3528' }}>
                {bg.feature}
              </span>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {bg.skillProficiencies.map((skillKey) => (
                <span
                  key={skillKey}
                  className="text-xs px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: '#1C1A15', color: '#C9A84C', border: '1px solid #7A6232' }}
                >
                  {SKILL_MAP[skillKey]?.name ?? skillKey}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
