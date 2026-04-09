'use client';

import type { ClassKey, SkillKey } from '@/lib/types';
import { CLASSES } from '@/lib/data/classes';
import { SKILL_MAP } from '@/lib/data/skills';
import { BACKGROUNDS } from '@/lib/data/backgrounds';

interface SkillsStepProps {
  classKey: ClassKey;
  background: string;
  selectedSkills: SkillKey[];
  onToggleSkill: (skill: SkillKey) => void;
}

const ABILITY_LABELS: Record<string, string> = {
  str: 'STR',
  dex: 'DEX',
  con: 'CON',
  int: 'INT',
  wis: 'WIS',
  cha: 'CHA',
};

export default function SkillsStep({
  classKey,
  background,
  selectedSkills,
  onToggleSkill,
}: SkillsStepProps) {
  const classDef = CLASSES[classKey];
  const { count, options } = classDef.skillChoices;
  const backgroundDef = BACKGROUNDS.find((b) => b.key === background);
  const backgroundSkills = backgroundDef?.skillProficiencies ?? [];

  const selectedCount = selectedSkills.length;
  const canSelectMore = selectedCount < count;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm" style={{ color: '#8A8070' }}>
          As a <span style={{ color: '#EDE8DC' }}>{classDef.name}</span>, choose{' '}
          <span style={{ color: '#C9A84C' }}>{count}</span> skill{count !== 1 ? 's' : ''} from the list below.
        </p>
        {backgroundSkills.length > 0 && (
          <p className="text-xs mt-1" style={{ color: '#7A6232' }}>
            Skills already granted by your background are marked and cannot be re-selected.
          </p>
        )}
      </div>

      {/* Selection counter */}
      <div
        className="flex items-center gap-2 px-3 py-2 rounded"
        style={{
          backgroundColor: '#26231A',
          border: `1px solid ${selectedCount === count ? '#C9A84C' : '#3A3528'}`,
        }}
      >
        <div className="flex gap-1.5">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className="rounded-full"
              style={{
                width: '10px',
                height: '10px',
                backgroundColor: i < selectedCount ? '#C9A84C' : 'transparent',
                border: `2px solid ${i < selectedCount ? '#C9A84C' : '#3A3528'}`,
              }}
            />
          ))}
        </div>
        <span className="text-xs font-mono-dice" style={{ color: selectedCount === count ? '#C9A84C' : '#8A8070' }}>
          {selectedCount}/{count} selected
          {selectedCount === count && ' ✓'}
        </span>
      </div>

      {/* Skill list */}
      <div className="grid grid-cols-1 gap-1.5 max-h-72 overflow-y-auto pr-1">
        {options.map((skillKey) => {
          const skill = SKILL_MAP[skillKey];
          if (!skill) return null;

          const isFromBackground = backgroundSkills.includes(skillKey);
          const isSelected = selectedSkills.includes(skillKey);
          const isDisabled = isFromBackground || (!isSelected && !canSelectMore);

          return (
            <button
              key={skillKey}
              type="button"
              onClick={() => !isDisabled && onToggleSkill(skillKey)}
              disabled={isDisabled}
              className="flex items-center gap-3 p-2 rounded text-left transition-all"
              style={{
                backgroundColor: isFromBackground
                  ? '#1C1A1500'
                  : isSelected
                  ? '#26231A'
                  : '#1C1A15',
                border: `1px solid ${
                  isFromBackground
                    ? '#3A3528'
                    : isSelected
                    ? '#C9A84C'
                    : isDisabled
                    ? '#2A2820'
                    : '#3A3528'
                }`,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                opacity: isDisabled && !isFromBackground ? 0.4 : 1,
              }}
            >
              {/* Checkbox */}
              <div
                className="flex-shrink-0 rounded flex items-center justify-center"
                style={{
                  width: '16px',
                  height: '16px',
                  backgroundColor: isFromBackground
                    ? '#7A623222'
                    : isSelected
                    ? '#C9A84C'
                    : 'transparent',
                  border: `2px solid ${
                    isFromBackground ? '#7A6232' : isSelected ? '#C9A84C' : '#3A3528'
                  }`,
                }}
              >
                {isFromBackground ? (
                  <span style={{ fontSize: '9px', color: '#7A6232' }}>bg</span>
                ) : isSelected ? (
                  <span style={{ fontSize: '10px', color: '#0F0E0C', fontWeight: 'bold' }}>✓</span>
                ) : null}
              </div>

              {/* Skill name */}
              <span
                className="text-sm flex-1"
                style={{
                  color: isFromBackground ? '#7A6232' : isSelected ? '#EDE8DC' : '#8A8070',
                }}
              >
                {skill.name}
              </span>

              {/* Ability tag */}
              <span
                className="text-xs font-mono-dice px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: '#1C1A15',
                  border: '1px solid #2A2820',
                  color: '#3A3528',
                }}
              >
                {ABILITY_LABELS[skill.ability] ?? skill.ability.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>

      {!canSelectMore && selectedCount === count && (
        <p className="text-xs text-center" style={{ color: '#4A8C5C' }}>
          All skill slots filled. Deselect a skill to swap.
        </p>
      )}
    </div>
  );
}
