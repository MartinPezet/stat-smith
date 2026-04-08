'use client';

import { useState } from 'react';
import type { AbilityKey, AbilityScoreMethod, AbilityScores } from '@/lib/types';
import {
  getAbilityModifier,
  formatModifier,
  STANDARD_ARRAY,
  POINT_BUY_COSTS,
  POINT_BUY_MAX,
} from '@/lib/calculations';

const ABILITY_LABELS: Record<AbilityKey, string> = {
  str: 'STR',
  dex: 'DEX',
  con: 'CON',
  int: 'INT',
  wis: 'WIS',
  cha: 'CHA',
};

const ABILITY_KEYS: AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

interface AbilityScoreStepProps {
  method: AbilityScoreMethod;
  abilityScores: AbilityScores;
  standardArrayAssignments: Record<AbilityKey, number | null>;
  pointBuyScores: AbilityScores;
  onMethodChange: (m: AbilityScoreMethod) => void;
  onAbilityScoreChange: (ability: AbilityKey, value: number) => void;
  onStandardArrayAssign: (ability: AbilityKey, value: number | null) => void;
  onPointBuyChange: (ability: AbilityKey, value: number) => void;
}

function getPointBuyCost(scores: AbilityScores): number {
  let total = 0;
  for (const key of ABILITY_KEYS) {
    total += POINT_BUY_COSTS[scores[key]] ?? 0;
  }
  return total;
}

export default function AbilityScoreStep({
  method,
  abilityScores,
  standardArrayAssignments,
  pointBuyScores,
  onMethodChange,
  onAbilityScoreChange,
  onStandardArrayAssign,
  onPointBuyChange,
}: AbilityScoreStepProps) {
  const [manualErrors, setManualErrors] = useState<Partial<Record<AbilityKey, string>>>({});

  const pointBuyCost = getPointBuyCost(pointBuyScores);
  const remainingPoints = POINT_BUY_MAX - pointBuyCost;

  const usedStandardValues = Object.values(standardArrayAssignments).filter((v) => v !== null) as number[];

  const handleManualChange = (ability: AbilityKey, raw: string) => {
    const num = parseInt(raw, 10);
    if (isNaN(num)) {
      setManualErrors((e) => ({ ...e, [ability]: 'Must be a number' }));
      return;
    }
    if (num < 1 || num > 30) {
      setManualErrors((e) => ({ ...e, [ability]: 'Must be 1–30' }));
      return;
    }
    setManualErrors((e) => {
      const next = { ...e };
      delete next[ability];
      return next;
    });
    onAbilityScoreChange(ability, num);
  };

  const handlePointBuyAdjust = (ability: AbilityKey, delta: number) => {
    const current = pointBuyScores[ability];
    const next = current + delta;
    if (next < 8 || next > 15) return;
    const nextCost = (POINT_BUY_COSTS[next] ?? 0) - (POINT_BUY_COSTS[current] ?? 0);
    if (delta > 0 && nextCost > remainingPoints) return;
    onPointBuyChange(ability, next);
  };

  return (
    <div className="space-y-4">
      {/* Method selector */}
      <div className="flex gap-2">
        {(['standard', 'pointbuy', 'manual'] as AbilityScoreMethod[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onMethodChange(m)}
            className="flex-1 py-2 text-xs rounded font-cinzel uppercase tracking-wider transition-all"
            style={{
              backgroundColor: method === m ? '#26231A' : 'transparent',
              border: `1px solid ${method === m ? '#C9A84C' : '#3A3528'}`,
              color: method === m ? '#C9A84C' : '#8A8070',
              cursor: 'pointer',
            }}
          >
            {m === 'standard' ? 'Standard Array' : m === 'pointbuy' ? 'Point Buy' : 'Manual Entry'}
          </button>
        ))}
      </div>

      {/* Standard Array */}
      {method === 'standard' && (
        <div className="space-y-3">
          <p className="text-xs" style={{ color: '#8A8070' }}>
            Assign each value from the standard array [15, 14, 13, 12, 10, 8] to your ability scores. Each value can only be used once.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {ABILITY_KEYS.map((ability) => {
              const assigned = standardArrayAssignments[ability];
              return (
                <div key={ability} className="flex items-center gap-2">
                  <span className="text-xs font-cinzel uppercase tracking-widest w-8" style={{ color: '#C9A84C' }}>
                    {ABILITY_LABELS[ability]}
                  </span>
                  <select
                    value={assigned ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? null : parseInt(e.target.value, 10);
                      onStandardArrayAssign(ability, val);
                    }}
                    className="flex-1 text-sm rounded px-2 py-1"
                    style={{
                      backgroundColor: '#26231A',
                      border: `1px solid ${assigned !== null ? '#C9A84C' : '#3A3528'}`,
                      color: '#EDE8DC',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="">— Select —</option>
                    {STANDARD_ARRAY.map((val) => {
                      const isUsedElsewhere = usedStandardValues.includes(val) && assigned !== val;
                      return (
                        <option key={val} value={val} disabled={isUsedElsewhere}>
                          {val} ({formatModifier(getAbilityModifier(val))})
                        </option>
                      );
                    })}
                  </select>
                  {assigned !== null && (
                    <span className="text-sm font-bold w-6 text-center font-mono-dice" style={{ color: '#EDE8DC' }}>
                      {formatModifier(getAbilityModifier(assigned))}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-xs" style={{ color: '#8A8070' }}>
            Assigned: {usedStandardValues.length}/6
          </div>
        </div>
      )}

      {/* Point Buy */}
      {method === 'pointbuy' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs" style={{ color: '#8A8070' }}>
              Spend points (max {POINT_BUY_MAX}) to set scores between 8–15.
            </p>
            <span
              className="text-sm font-bold font-mono-dice px-2 py-0.5 rounded"
              style={{
                backgroundColor: '#26231A',
                color: remainingPoints >= 0 ? '#C9A84C' : '#B03030',
                border: '1px solid #3A3528',
              }}
            >
              {remainingPoints} pts left
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {ABILITY_KEYS.map((ability) => {
              const score = pointBuyScores[ability];
              const cost = POINT_BUY_COSTS[score] ?? 0;
              return (
                <div key={ability} className="flex items-center gap-2">
                  <span className="text-xs font-cinzel uppercase tracking-widest w-8" style={{ color: '#C9A84C' }}>
                    {ABILITY_LABELS[ability]}
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePointBuyAdjust(ability, -1)}
                    disabled={score <= 8}
                    className="w-6 h-6 rounded flex items-center justify-center text-sm font-bold"
                    style={{
                      backgroundColor: '#26231A',
                      border: '1px solid #3A3528',
                      color: score <= 8 ? '#3A3528' : '#C9A84C',
                      cursor: score <= 8 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    −
                  </button>
                  <span className="text-sm font-bold w-8 text-center font-mono-dice" style={{ color: '#EDE8DC' }}>
                    {score}
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePointBuyAdjust(ability, 1)}
                    disabled={score >= 15 || (POINT_BUY_COSTS[score + 1] ?? 0) - cost > remainingPoints}
                    className="w-6 h-6 rounded flex items-center justify-center text-sm font-bold"
                    style={{
                      backgroundColor: '#26231A',
                      border: '1px solid #3A3528',
                      color: score >= 15 || (POINT_BUY_COSTS[score + 1] ?? 0) - cost > remainingPoints ? '#3A3528' : '#C9A84C',
                      cursor: score >= 15 || (POINT_BUY_COSTS[score + 1] ?? 0) - cost > remainingPoints ? 'not-allowed' : 'pointer',
                    }}
                  >
                    +
                  </button>
                  <span className="text-xs font-mono-dice" style={{ color: '#8A8070' }}>
                    ({formatModifier(getAbilityModifier(score))})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Manual Entry */}
      {method === 'manual' && (
        <div className="space-y-3">
          <p className="text-xs" style={{ color: '#8A8070' }}>
            Enter ability scores manually. Each score must be between 1 and 30.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {ABILITY_KEYS.map((ability) => (
              <div key={ability}>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-cinzel uppercase tracking-widest w-8" style={{ color: '#C9A84C' }}>
                    {ABILITY_LABELS[ability]}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={abilityScores[ability]}
                    onChange={(e) => handleManualChange(ability, e.target.value)}
                    className="w-16 text-center text-sm rounded px-2 py-1 font-mono-dice"
                    style={{
                      backgroundColor: '#26231A',
                      border: `1px solid ${manualErrors[ability] ? '#B03030' : '#3A3528'}`,
                      color: '#EDE8DC',
                    }}
                  />
                  <span className="text-sm font-bold font-mono-dice" style={{ color: '#8A8070' }}>
                    {formatModifier(getAbilityModifier(abilityScores[ability]))}
                  </span>
                </div>
                {manualErrors[ability] && (
                  <p className="text-xs mt-0.5 ml-10" style={{ color: '#B03030' }}>
                    {manualErrors[ability]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
