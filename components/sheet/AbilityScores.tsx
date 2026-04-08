'use client';

import { useState } from 'react';
import { useCharacterStore } from '@/store/characterStore';
import { getClassTint } from '@/lib/data/classes';
import { getAbilityModifier, formatModifier, clampAbilityScore } from '@/lib/calculations';
import type { AbilityKey } from '@/lib/types';

const ABILITY_LABELS: Record<AbilityKey, string> = {
  str: 'STR',
  dex: 'DEX',
  con: 'CON',
  int: 'INT',
  wis: 'WIS',
  cha: 'CHA',
};

const ABILITY_FULL_NAMES: Record<AbilityKey, string> = {
  str: 'Strength',
  dex: 'Dexterity',
  con: 'Constitution',
  int: 'Intelligence',
  wis: 'Wisdom',
  cha: 'Charisma',
};

const ABILITY_KEYS: AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export default function AbilityScores() {
  const character = useCharacterStore((s) => s.character);
  const setAbilityScore = useCharacterStore((s) => s.setAbilityScore);

  const [editing, setEditing] = useState<AbilityKey | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState('');

  if (!character) return null;

  const tint = getClassTint(character.class);

  const handleStartEdit = (ability: AbilityKey) => {
    setEditing(ability);
    setEditValue(String(character.abilityScores[ability]));
    setEditError('');
  };

  const handleCommitEdit = (ability: AbilityKey) => {
    const num = parseInt(editValue, 10);
    if (isNaN(num)) {
      // Revert to original on invalid input
      setEditing(null);
      setEditError('');
      return;
    }
    // Clamp to valid range (1-30)
    const clamped = clampAbilityScore(num);
    setAbilityScore(ability, clamped);
    setEditing(null);
    setEditError('');
  };

  const handleKeyDown = (e: React.KeyboardEvent, ability: AbilityKey) => {
    if (e.key === 'Enter') handleCommitEdit(ability);
    if (e.key === 'Escape') {
      setEditing(null);
      setEditError('');
    }
  };

  return (
    <div className="panel-card">
      <h2
        className="section-header mb-4"
        style={{ color: tint }}
      >
        Ability Scores
      </h2>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {ABILITY_KEYS.map((ability) => {
          const score = character.abilityScores[ability];
          const modifier = getAbilityModifier(score);
          const isEditing = editing === ability;

          return (
            <div key={ability} className="flex flex-col items-center">
              {/* Stat bubble */}
              <div
                className="relative flex flex-col items-center justify-center rounded-full cursor-pointer transition-all hover:border-opacity-100"
                style={{
                  width: '76px',
                  height: '76px',
                  backgroundColor: '#1C1A15',
                  border: `2px solid ${isEditing ? tint : '#C9A84C'}`,
                  boxShadow: isEditing ? `0 0 12px ${tint}44` : 'none',
                }}
                onClick={() => !isEditing && handleStartEdit(ability)}
                title={ABILITY_FULL_NAMES[ability]}
              >
                {isEditing ? (
                  <input
                    autoFocus
                    type="number"
                    min={1}
                    max={30}
                    value={editValue}
                    onChange={(e) => {
                      setEditValue(e.target.value);
                      setEditError('');
                    }}
                    onBlur={() => handleCommitEdit(ability)}
                    onKeyDown={(e) => handleKeyDown(e, ability)}
                    className="w-12 text-center text-lg font-bold bg-transparent outline-none font-mono-dice"
                    style={{ color: '#EDE8DC' }}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <>
                    <span
                      className="text-xl font-bold font-mono-dice leading-none"
                      style={{ color: '#EDE8DC' }}
                    >
                      {formatModifier(modifier)}
                    </span>
                    <span
                      className="text-xs mt-0.5 font-mono-dice"
                      style={{ color: '#8A8070' }}
                    >
                      {score}
                    </span>
                  </>
                )}
              </div>

              {/* Ability label */}
              <span
                className="text-xs font-cinzel uppercase tracking-widest mt-2"
                style={{ color: '#C9A84C' }}
              >
                {ABILITY_LABELS[ability]}
              </span>

              {/* Error */}
              {isEditing && editError && (
                <span className="text-xs mt-0.5 text-center" style={{ color: '#B03030' }}>
                  {editError}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs mt-3 text-center" style={{ color: '#3A3528' }}>
        Click a stat bubble to edit
      </p>
    </div>
  );
}
