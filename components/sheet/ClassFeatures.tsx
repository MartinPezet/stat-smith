'use client';

import { useState } from 'react';
import { Zap, Wind, Swords, Heart, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { useCharacterStore } from '@/store/characterStore';
import { getUnlockedFeatures } from '@/lib/data/classFeatures';
import { getClassTint } from '@/lib/data/classes';
import {
  getActionSurgeMax,
  getRageChargesMax,
  getLayOnHandsMax,
  getKiPointsMax,
} from '@/lib/calculations';

// ─── Resource Pip Display ──────────────────────────────────────────────────────

interface ResourcePipsProps {
  total: number;
  used: number;
  onUse: () => void;
  onRestore: () => void;
  color?: string;
}

function ResourcePips({ total, used, onUse, onRestore, color = '#C9A84C' }: ResourcePipsProps) {
  const remaining = total - used;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex gap-1 flex-wrap">
        {Array.from({ length: total }, (_, i) => {
          const isAvailable = i < remaining;
          return (
            <div
              key={i}
              className="rounded-full border-2 transition-all"
              style={{
                width: '16px',
                height: '16px',
                backgroundColor: isAvailable ? color : 'transparent',
                borderColor: isAvailable ? color : '#3A3528',
                opacity: isAvailable ? 1 : 0.5,
              }}
              title={isAvailable ? 'Available' : 'Expended'}
            />
          );
        })}
      </div>
      <span className="text-xs font-mono-dice" style={{ color: '#EDE8DC' }}>
        {remaining}/{total}
      </span>
      <div className="flex gap-1 ml-auto">
        <button
          type="button"
          onClick={onUse}
          disabled={remaining <= 0}
          className="px-2 py-1 rounded text-xs transition-all"
          style={{
            backgroundColor: remaining <= 0 ? '#1C1A15' : '#C9A84C22',
            border: `1px solid ${remaining <= 0 ? '#3A3528' : color}`,
            color: remaining <= 0 ? '#3A3528' : color,
            cursor: remaining <= 0 ? 'not-allowed' : 'pointer',
            minWidth: '44px',
            minHeight: '32px',
          }}
          aria-disabled={remaining <= 0}
          title="Use one"
        >
          Use
        </button>
        <button
          type="button"
          onClick={onRestore}
          disabled={used <= 0}
          className="px-2 py-1 rounded text-xs transition-all"
          style={{
            backgroundColor: used <= 0 ? '#1C1A15' : '#4A8C5C22',
            border: `1px solid ${used <= 0 ? '#3A3528' : '#4A8C5C'}`,
            color: used <= 0 ? '#3A3528' : '#4A8C5C',
            cursor: used <= 0 ? 'not-allowed' : 'pointer',
            minWidth: '44px',
            minHeight: '32px',
          }}
          aria-disabled={used <= 0}
          title="Restore one"
        >
          +1
        </button>
      </div>
    </div>
  );
}

// ─── Lay on Hands HP Pool ──────────────────────────────────────────────────────

interface LayOnHandsTrackerProps {
  max: number;
  used: number;
  onSpend: (amount: number) => void;
  onRestore: (amount: number) => void;
}

function LayOnHandsTracker({ max, used, onSpend, onRestore }: LayOnHandsTrackerProps) {
  const [spendAmount, setSpendAmount] = useState('');
  const remaining = max - used;

  function handleSpend() {
    const n = parseInt(spendAmount, 10);
    if (isNaN(n) || n <= 0 || n > remaining) return;
    onSpend(n);
    setSpendAmount('');
  }

  function handleRestore() {
    const n = parseInt(spendAmount, 10);
    if (isNaN(n) || n <= 0 || n > used) return;
    onRestore(n);
    setSpendAmount('');
  }

  return (
    <div className="space-y-2">
      {/* Pool bar */}
      <div className="flex items-center gap-2">
        <div
          className="flex-1 h-3 rounded overflow-hidden"
          style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
        >
          <div
            className="h-full transition-all"
            style={{
              width: `${max > 0 ? (remaining / max) * 100 : 0}%`,
              backgroundColor: '#C9A84C',
            }}
          />
        </div>
        <span className="text-xs font-mono-dice" style={{ color: '#EDE8DC' }}>
          {remaining}/{max} HP
        </span>
      </div>

      {/* Spend/restore controls */}
      <div className="flex gap-2">
        <input
          type="number"
          value={spendAmount}
          onChange={(e) => setSpendAmount(e.target.value)}
          placeholder="HP amount"
          min={1}
          max={max}
          className="dnd-input text-sm"
          style={{ flex: 1, minHeight: '44px' }}
        />
        <button
          type="button"
          onClick={handleSpend}
          disabled={remaining <= 0 || !spendAmount}
          className="px-3 py-2 rounded text-xs"
          style={{
            backgroundColor: remaining <= 0 ? '#1C1A15' : '#B0303022',
            border: `1px solid ${remaining <= 0 ? '#3A3528' : '#B03030'}`,
            color: remaining <= 0 ? '#3A3528' : '#B03030',
            cursor: remaining <= 0 ? 'not-allowed' : 'pointer',
            minHeight: '44px',
          }}
          title="Spend HP from pool"
        >
          Heal
        </button>
        <button
          type="button"
          onClick={handleRestore}
          disabled={used <= 0 || !spendAmount}
          className="px-3 py-2 rounded text-xs"
          style={{
            backgroundColor: used <= 0 ? '#1C1A15' : '#4A8C5C22',
            border: `1px solid ${used <= 0 ? '#3A3528' : '#4A8C5C'}`,
            color: used <= 0 ? '#3A3528' : '#4A8C5C',
            cursor: used <= 0 ? 'not-allowed' : 'pointer',
            minHeight: '44px',
          }}
          title="Restore HP to pool"
        >
          Restore
        </button>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ClassFeatures() {
  const character = useCharacterStore((s) => s.character);
  const useSecondWind = useCharacterStore((s) => s.useSecondWind);
  const restoreSecondWind = useCharacterStore((s) => s.restoreSecondWind);
  const useActionSurge = useCharacterStore((s) => s.useActionSurge);
  const restoreActionSurge = useCharacterStore((s) => s.restoreActionSurge);
  const useRage = useCharacterStore((s) => s.useRage);
  const restoreRage = useCharacterStore((s) => s.restoreRage);
  const toggleRecklessAttack = useCharacterStore((s) => s.toggleRecklessAttack);
  const spendLayOnHands = useCharacterStore((s) => s.spendLayOnHands);
  const restoreLayOnHands = useCharacterStore((s) => s.restoreLayOnHands);
  const spendKiPoints = useCharacterStore((s) => s.spendKiPoints);
  const restoreKiPoints = useCharacterStore((s) => s.restoreKiPoints);

  const [expandedFeatures, setExpandedFeatures] = useState<Set<string>>(new Set());

  if (!character) return null;

  const tint = getClassTint(character.class);
  const unlockedFeatures = getUnlockedFeatures(character.class, character.level);

  function toggleExpanded(id: string) {
    setExpandedFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // If no class selected or no features for this class
  if (unlockedFeatures.length === 0) {
    return (
      <div className="panel-card">
        <h2 className="section-header mb-4" style={{ color: tint }}>
          Class Features
        </h2>
        <div className="py-6 text-center text-sm" style={{ color: '#8A8070' }}>
          {character.class
            ? `No trackable features for ${character.class} at level ${character.level}.`
            : 'Select a class to see features.'}
        </div>
      </div>
    );
  }

  // ── Feature-specific resource renderers ──────────────────────────────────
  function renderFeatureBody(featureId: string): React.ReactNode {
    if (!character) return null;
    const { classResources, level, class: cls } = character;

    switch (featureId) {
      case 'second_wind': {
        return (
          <div className="mt-2">
            <ResourcePips
              total={1}
              used={classResources.secondWindUsed ? 1 : 0}
              onUse={() => useSecondWind()}
              onRestore={() => restoreSecondWind()}
              color="#4A8C5C"
            />
            <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
              Heals 1d10 + {level} HP (bonus action). Recharges on short/long rest.
            </p>
          </div>
        );
      }

      case 'action_surge': {
        const max = getActionSurgeMax(level);
        return (
          <div className="mt-2">
            <ResourcePips
              total={max}
              used={classResources.actionSurgeUsed}
              onUse={() => useActionSurge()}
              onRestore={() => restoreActionSurge()}
              color="#4A6FA5"
            />
            <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
              Gain one extra action this turn. Recharges on short/long rest.
            </p>
          </div>
        );
      }

      case 'rage': {
        const max = getRageChargesMax(level);
        return (
          <div className="mt-2">
            <ResourcePips
              total={max}
              used={classResources.rageChargesUsed}
              onUse={() => useRage()}
              onRestore={() => restoreRage(1)}
              color="#8B3A3A"
            />
            <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
              {max} rages per long rest. Bonus melee damage and resistances.
            </p>
          </div>
        );
      }

      case 'reckless_attack': {
        const isActive = classResources.recklessAttackActive;
        const canUse = cls === 'barbarian' && level >= 2;
        return (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => canUse && toggleRecklessAttack()}
              disabled={!canUse}
              className="flex items-center gap-2 px-3 py-2 rounded text-sm transition-all w-full"
              style={{
                backgroundColor: isActive ? '#8B3A3A22' : '#26231A',
                border: `1px solid ${isActive ? '#8B3A3A' : '#3A3528'}`,
                color: isActive ? '#FF6B6B' : '#8A8070',
                cursor: canUse ? 'pointer' : 'not-allowed',
                minHeight: '44px',
              }}
              aria-pressed={isActive}
            >
              <Swords size={14} />
              <span>{isActive ? 'Reckless Attack Active' : 'Toggle Reckless Attack'}</span>
              {isActive && (
                <span className="ml-auto text-xs" style={{ color: '#8A8070' }}>
                  (adv. on STR attacks; attackers have adv. on you)
                </span>
              )}
            </button>
            {!canUse && (
              <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
                Available at Barbarian level 2.
              </p>
            )}
          </div>
        );
      }

      case 'lay_on_hands': {
        const max = getLayOnHandsMax(level);
        const used = classResources.layOnHandsUsed;
        return (
          <div className="mt-2">
            <LayOnHandsTracker
              max={max}
              used={used}
              onSpend={(amt) => spendLayOnHands(amt)}
              onRestore={(amt) => restoreLayOnHands(amt)}
            />
          </div>
        );
      }

      case 'divine_smite': {
        return (
          <p className="text-xs mt-2" style={{ color: '#8A8070' }}>
            Expend a spell slot on a melee hit to deal radiant damage. (Spell slots tracked in Sprint 3.)
          </p>
        );
      }

      case 'martial_arts': {
        // Unarmed strike die by level
        const unarmedDie =
          level >= 17 ? '1d10' :
          level >= 11 ? '1d8' :
          level >= 5 ? '1d6' :
          '1d4';
        return (
          <p className="text-xs mt-2" style={{ color: '#8A8070' }}>
            Unarmed strike: {unarmedDie}. Use DEX instead of STR for monk weapons.
          </p>
        );
      }

      case 'ki': {
        const max = getKiPointsMax(level);
        return (
          <div className="mt-2">
            <ResourcePips
              total={max}
              used={classResources.kiPointsUsed}
              onUse={() => spendKiPoints(1)}
              onRestore={() => restoreKiPoints(1)}
              color="#5A3A8B"
            />
            <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
              {max} Ki points at level {level}. Recharges on short/long rest.
            </p>
          </div>
        );
      }

      case 'flurry_of_blows': {
        const kiRemaining = getKiPointsMax(level) - classResources.kiPointsUsed;
        return (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => spendKiPoints(1)}
              disabled={kiRemaining < 1}
              className="flex items-center gap-2 px-3 py-2 rounded text-sm transition-all"
              style={{
                backgroundColor: kiRemaining >= 1 ? '#5A3A8B22' : '#1C1A15',
                border: `1px solid ${kiRemaining >= 1 ? '#5A3A8B' : '#3A3528'}`,
                color: kiRemaining >= 1 ? '#9B8ADB' : '#3A3528',
                cursor: kiRemaining >= 1 ? 'pointer' : 'not-allowed',
                minHeight: '44px',
              }}
              aria-disabled={kiRemaining < 1}
            >
              <Zap size={14} />
              Spend 1 Ki — Flurry of Blows (2 unarmed strikes)
            </button>
            <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
              {kiRemaining} Ki remaining. After Attack action.
            </p>
          </div>
        );
      }

      default:
        return null;
    }
  }

  // Icons per feature
  function getFeatureIcon(featureId: string): React.ReactNode {
    switch (featureId) {
      case 'second_wind': return <Heart size={14} />;
      case 'action_surge': return <Zap size={14} />;
      case 'rage': return <Wind size={14} />;
      case 'reckless_attack': return <Swords size={14} />;
      case 'lay_on_hands': return <Sparkles size={14} />;
      case 'divine_smite': return <Sparkles size={14} />;
      case 'ki': return <Zap size={14} />;
      case 'flurry_of_blows': return <Swords size={14} />;
      default: return <Sparkles size={14} />;
    }
  }

  return (
    <div className="panel-card">
      <h2 className="section-header mb-4" style={{ color: tint }}>
        Class Features
      </h2>

      <div className="space-y-3">
        {unlockedFeatures.map((feature) => {
          const isExpanded = expandedFeatures.has(feature.id);

          return (
            <div
              key={feature.id}
              className="rounded-lg overflow-hidden"
              style={{ border: '1px solid #3A3528' }}
            >
              {/* Feature header */}
              <button
                type="button"
                onClick={() => toggleExpanded(feature.id)}
                className="w-full flex items-center gap-2 p-3 text-left transition-all"
                style={{
                  backgroundColor: isExpanded ? '#26231A' : '#1C1A15',
                  color: '#EDE8DC',
                  minHeight: '44px',
                }}
              >
                <span style={{ color: tint }}>{getFeatureIcon(feature.id)}</span>
                <span className="flex-1 text-sm font-medium">{feature.name}</span>
                <span className="text-xs" style={{ color: '#8A8070' }}>
                  Level {feature.unlockLevel}
                </span>
                {isExpanded ? (
                  <ChevronUp size={14} style={{ color: '#8A8070' }} />
                ) : (
                  <ChevronDown size={14} style={{ color: '#8A8070' }} />
                )}
              </button>

              {/* Feature body */}
              {isExpanded && (
                <div
                  className="px-3 pb-3"
                  style={{ backgroundColor: '#26231A' }}
                >
                  <p className="text-xs mb-2" style={{ color: '#8A8070' }}>
                    {feature.description}
                  </p>
                  {renderFeatureBody(feature.id)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
