'use client';

import { useState } from 'react';
import { useCharacterStore } from '@/store/characterStore';
import { getClassTint } from '@/lib/data/classes';
import { CLASSES } from '@/lib/data/classes';
import { SKILLS } from '@/lib/data/skills';
import {
  getAbilityModifier,
  getSaveBonus,
  getSkillBonus,
  getProficiencyBonus,
  formatModifier,
} from '@/lib/calculations';
import type { AbilityKey, SkillKey } from '@/lib/types';

const ABILITY_KEYS: AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const ABILITY_LABELS: Record<AbilityKey, string> = {
  str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA',
};

export default function SavingThrowsSkills() {
  const character = useCharacterStore((s) => s.character);
  const toggleSaveProficiency = useCharacterStore((s) => s.toggleSaveProficiency);
  const toggleSkillProficiency = useCharacterStore((s) => s.toggleSkillProficiency);
  const toggleExpertise = useCharacterStore((s) => s.toggleExpertise);

  const [savesCollapsed, setSavesCollapsed] = useState(false);
  const [skillsCollapsed, setSkillsCollapsed] = useState(false);

  if (!character) return null;

  const tint = getClassTint(character.class);
  const profBonus = getProficiencyBonus(character.level);
  const isRogue = character.class === 'rogue';
  // Bard expertise is level 3+, so not at creation (level 1)
  // We allow expertise toggle only for rogue at any level
  const canHaveExpertise = isRogue;

  // Count rogue expertise slots: Rogue gets 2 expertise at level 1
  const expertiseCount = Object.values(character.skillProficiencies).filter((p) => p.expertise).length;
  const maxExpertise = isRogue ? 2 + (character.level >= 6 ? 2 : 0) : 0;
  const expertiseSlotsLeft = maxExpertise - expertiseCount;

  return (
    <div className="space-y-4">
      {/* Saving Throws */}
      <div className="panel-card">
        <button
          type="button"
          className="flex items-center justify-between w-full"
          onClick={() => setSavesCollapsed(!savesCollapsed)}
        >
          <h2 className="section-header" style={{ color: tint }}>
            Saving Throws
          </h2>
          <span style={{ color: '#8A8070' }}>{savesCollapsed ? '▶' : '▼'}</span>
        </button>

        {!savesCollapsed && (
          <div className="mt-3 space-y-1.5">
            {ABILITY_KEYS.map((ability) => {
              const proficient = character.saveProficiencies[ability];
              const bonus = getSaveBonus(ability, character.abilityScores, character.saveProficiencies, character.level);

              return (
                <div key={ability} className="flex items-center gap-2">
                  {/* Proficiency dot */}
                  <button
                    type="button"
                    onClick={() => toggleSaveProficiency(ability)}
                    className="flex-shrink-0 transition-all"
                    title={proficient ? 'Click to remove proficiency' : 'Click to add proficiency'}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  >
                    <div
                      className="prof-dot"
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        border: `2px solid ${proficient ? '#C9A84C' : '#8A8070'}`,
                        backgroundColor: proficient ? '#C9A84C' : 'transparent',
                        display: 'inline-block',
                        flexShrink: 0,
                        cursor: 'pointer',
                      }}
                    />
                  </button>

                  {/* Bonus */}
                  <span
                    className="text-sm font-bold font-mono-dice w-8 text-right"
                    style={{ color: '#EDE8DC' }}
                  >
                    {formatModifier(bonus)}
                  </span>

                  {/* Name */}
                  <span className="text-sm" style={{ color: '#8A8070' }}>
                    {ABILITY_LABELS[ability]} Save
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Skills */}
      <div className="panel-card">
        <button
          type="button"
          className="flex items-center justify-between w-full"
          onClick={() => setSkillsCollapsed(!skillsCollapsed)}
        >
          <h2 className="section-header" style={{ color: tint }}>
            Skills
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs" style={{ color: '#8A8070' }}>
              Prof: +{profBonus}
            </span>
            <span style={{ color: '#8A8070' }}>{skillsCollapsed ? '▶' : '▼'}</span>
          </div>
        </button>

        {!skillsCollapsed && (
          <>
            {canHaveExpertise && (
              <div className="mt-2 text-xs px-2 py-1 rounded" style={{ backgroundColor: '#26231A', color: '#C9A84C', border: '1px solid #7A6232' }}>
                Expertise: {expertiseCount}/{maxExpertise} slots used
                {expertiseSlotsLeft > 0 && (
                  <span style={{ color: '#8A8070' }}> — click ★ to assign to proficient skills</span>
                )}
              </div>
            )}
            <div className="mt-3 space-y-1">
              {SKILLS.map((skill) => {
                const prof = character.skillProficiencies[skill.key as SkillKey];
                const bonus = getSkillBonus(skill.key as SkillKey, character.abilityScores, character.skillProficiencies, character.level);
                const canToggleExpertise =
                  canHaveExpertise &&
                  prof.proficient &&
                  (prof.expertise || expertiseSlotsLeft > 0);

                return (
                  <div key={skill.key} className="flex items-center gap-2">
                    {/* Proficiency dot */}
                    <button
                      type="button"
                      onClick={() => toggleSkillProficiency(skill.key as SkillKey)}
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                      title={prof.proficient ? 'Remove proficiency' : 'Add proficiency'}
                    >
                      <div
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          border: `2px solid ${prof.expertise ? '#C9A84C' : prof.proficient ? '#C9A84C' : '#8A8070'}`,
                          backgroundColor: prof.expertise ? '#C9A84C' : prof.proficient ? '#C9A84C' : 'transparent',
                          boxShadow: prof.expertise ? '0 0 0 2px #0F0E0C, 0 0 0 4px #C9A84C' : 'none',
                          display: 'inline-block',
                          flexShrink: 0,
                          cursor: 'pointer',
                        }}
                      />
                    </button>

                    {/* Bonus */}
                    <span
                      className="text-sm font-bold font-mono-dice w-8 text-right flex-shrink-0"
                      style={{ color: '#EDE8DC' }}
                    >
                      {formatModifier(bonus)}
                    </span>

                    {/* Skill name */}
                    <span
                      className="text-sm flex-1"
                      style={{ color: prof.proficient ? '#EDE8DC' : '#8A8070' }}
                    >
                      {skill.name}
                    </span>

                    {/* Ability tag */}
                    <span
                      className="text-xs"
                      style={{ color: '#3A3528' }}
                    >
                      {skill.ability.toUpperCase()}
                    </span>

                    {/* Expertise toggle (Rogue only) */}
                    {canHaveExpertise && prof.proficient && (
                      <button
                        type="button"
                        onClick={() => canToggleExpertise && toggleExpertise(skill.key as SkillKey)}
                        title={prof.expertise ? 'Remove expertise' : canToggleExpertise ? 'Add expertise' : 'No expertise slots left'}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          cursor: canToggleExpertise ? 'pointer' : 'not-allowed',
                          color: prof.expertise ? '#C9A84C' : canToggleExpertise ? '#7A6232' : '#3A3528',
                          fontSize: '10px',
                          lineHeight: 1,
                        }}
                      >
                        ★
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
