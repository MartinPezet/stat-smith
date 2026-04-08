'use client';

import { CLASSES, CLASS_FAMILY, CLASS_TINT } from '@/lib/data/classes';
import type { ClassKey } from '@/lib/types';

interface ClassStepProps {
  selectedClass: ClassKey | '';
  onSelect: (cls: ClassKey) => void;
}

const CLASS_ICONS: Record<ClassKey, string> = {
  barbarian: '⚔️',
  bard: '🎵',
  cleric: '✝️',
  druid: '🌿',
  fighter: '🛡️',
  monk: '👊',
  paladin: '⚡',
  ranger: '🏹',
  rogue: '🗡️',
  sorcerer: '🔥',
  warlock: '🌙',
  wizard: '📖',
};

export default function ClassStep({ selectedClass, onSelect }: ClassStepProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm" style={{ color: '#8A8070' }}>
        Your class defines your character&apos;s primary skills, hit points, and abilities.
      </p>
      <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
        {(Object.values(CLASSES) as typeof CLASSES[ClassKey][]).map((cls) => {
          const family = CLASS_FAMILY[cls.key];
          const tint = CLASS_TINT[family];
          const isSelected = selectedClass === cls.key;

          return (
            <button
              key={cls.key}
              type="button"
              onClick={() => onSelect(cls.key)}
              className="text-left p-3 rounded transition-all"
              style={{
                backgroundColor: isSelected ? '#26231A' : '#1C1A15',
                border: `1px solid ${isSelected ? tint : '#3A3528'}`,
                cursor: 'pointer',
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{CLASS_ICONS[cls.key]}</span>
                <span
                  className="text-sm font-semibold font-cinzel"
                  style={{ color: isSelected ? tint : '#EDE8DC' }}
                >
                  {cls.name}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs" style={{ color: '#8A8070' }}>
                <span className="font-mono-dice" style={{ color: '#C9A84C' }}>
                  d{cls.hitDie}
                </span>
                <span>•</span>
                <span>{cls.spellcastingAbility ? `${cls.spellcastingAbility.toUpperCase()} casting` : 'Non-caster'}</span>
              </div>
              <div className="text-xs mt-1" style={{ color: '#8A8070' }}>
                {cls.description.substring(0, 60)}...
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
