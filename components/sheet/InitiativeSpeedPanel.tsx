'use client';

import { Zap, Wind, AlertTriangle } from 'lucide-react';
import { useCharacterStore } from '@/store/characterStore';
import {
  getAbilityModifier,
  formatModifier,
  getRaceSpeed,
  getEffectiveSpeed,
} from '@/lib/calculations';
import { getClassTint } from '@/lib/data/classes';
import type { ActiveConditions } from '@/lib/types';

// ─── Condition Badge ──────────────────────────────────────────────────────────

interface ConditionBadgeProps {
  label: string;
  active: boolean;
  onToggle: () => void;
  color?: string;
}

function ConditionBadge({ label, active, onToggle, color = '#B03030' }: ConditionBadgeProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-1 px-3 py-2 rounded text-xs font-medium transition-all"
      style={{
        backgroundColor: active ? `${color}22` : '#26231A',
        border: `1px solid ${active ? color : '#3A3528'}`,
        color: active ? color : '#8A8070',
        minHeight: '44px',
        minWidth: '44px',
      }}
      aria-pressed={active}
    >
      {active && <AlertTriangle size={12} />}
      {label}
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function InitiativeSpeedPanel() {
  const character = useCharacterStore((s) => s.character);
  const toggleCondition = useCharacterStore((s) => s.toggleCondition);

  if (!character) return null;

  const tint = getClassTint(character.class);

  // Initiative = DEX modifier
  const dexMod = getAbilityModifier(character.abilityScores.dex);
  const initiative = dexMod;

  // Base speed from race
  const baseSpeed = getRaceSpeed(character.race);
  const hasRaceSet = !!character.race;

  // Effective speed (with class bonuses and conditions)
  const effectiveSpeed = getEffectiveSpeed(
    baseSpeed,
    character.class,
    character.level,
    character.equippedArmorId,
    character.conditions
  );

  // Monk / Barbarian bonus description
  function getSpeedBonusDescription(): string | null {
    if (
      character!.class === 'monk' &&
      character!.level >= 2 &&
      character!.equippedArmorId === null
    ) {
      const bonus =
        character!.level >= 18 ? 30 :
        character!.level >= 14 ? 25 :
        character!.level >= 10 ? 20 :
        character!.level >= 6 ? 15 :
        10;
      return `Unarmored Movement +${bonus} ft`;
    }
    if (character!.class === 'barbarian' && character!.level >= 5) {
      return 'Fast Movement +10 ft';
    }
    return null;
  }

  const speedBonus = getSpeedBonusDescription();
  const isGrappled = character.conditions.grappled;
  const isProne = character.conditions.prone;

  return (
    <div className="panel-card">
      <h2 className="section-header mb-4" style={{ color: tint }}>
        Initiative &amp; Speed
      </h2>

      <div className="space-y-4">
        {/* Initiative */}
        <div className="flex items-center gap-4">
          <div
            className="flex flex-col items-center justify-center rounded-lg border-2 min-w-[64px] min-h-[64px]"
            style={{ borderColor: '#C9A84C', backgroundColor: '#1C1A15' }}
          >
            <Zap size={14} style={{ color: '#C9A84C' }} className="mb-1" />
            <span
              className="font-mono-dice font-bold leading-none"
              style={{ fontSize: '1.5rem', color: '#EDE8DC' }}
            >
              {formatModifier(initiative)}
            </span>
            <span className="text-xs mt-1" style={{ color: '#8A8070' }}>Initiative</span>
          </div>
          <div className="text-xs" style={{ color: '#8A8070' }}>
            <p>DEX modifier ({formatModifier(dexMod)})</p>
            <p className="mt-1">Roll d20 + initiative at the start of combat</p>
          </div>
        </div>

        {/* Speed */}
        <div className="flex items-center gap-4">
          <div
            className="flex flex-col items-center justify-center rounded-lg border-2 min-w-[64px] min-h-[64px] relative"
            style={{
              borderColor: isGrappled ? '#B03030' : isProne ? '#8B3A3A' : '#C9A84C',
              backgroundColor: '#1C1A15',
            }}
          >
            <Wind size={14} style={{ color: isGrappled ? '#B03030' : '#C9A84C' }} className="mb-1" />
            <span
              className="font-mono-dice font-bold leading-none"
              style={{
                fontSize: '1.25rem',
                color: isGrappled ? '#B03030' : '#EDE8DC',
              }}
            >
              {effectiveSpeed}
            </span>
            <span className="text-xs" style={{ color: '#8A8070' }}>ft</span>
            <span className="text-xs mt-0.5" style={{ color: '#8A8070' }}>Speed</span>
          </div>

          <div className="flex-1">
            <div className="text-xs space-y-0.5" style={{ color: '#8A8070' }}>
              <p>
                Base: {baseSpeed} ft
                {!hasRaceSet && (
                  <span className="ml-1 px-1 rounded" style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}>
                    default
                  </span>
                )}
              </p>
              {speedBonus && (
                <p style={{ color: '#4A8C5C' }}>+ {speedBonus}</p>
              )}
              {isGrappled && (
                <p style={{ color: '#B03030' }}>
                  🔴 Grappled — Speed = 0
                </p>
              )}
              {isProne && !isGrappled && (
                <p style={{ color: '#8B3A3A' }}>
                  🟠 Prone — Speed halved ({baseSpeed} ÷ 2 = {effectiveSpeed} ft)
                </p>
              )}
            </div>

            {/* Condition badges */}
            <div className="flex gap-2 mt-2 flex-wrap">
              {(Object.keys(character.conditions) as Array<keyof ActiveConditions>).map((cond) => (
                <ConditionBadge
                  key={cond}
                  label={cond.charAt(0).toUpperCase() + cond.slice(1)}
                  active={character.conditions[cond]}
                  onToggle={() => toggleCondition(cond)}
                  color={cond === 'grappled' ? '#B03030' : '#8B3A3A'}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
