'use client';

import { useState } from 'react';
import { Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { useCharacterStore } from '@/store/characterStore';
import { calculateAC } from '@/lib/calculations';
import { ARMOR_ITEMS } from '@/lib/data/armor';
import { getClassTint } from '@/lib/data/classes';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ManualOverrideState {
  inputValue: string;
  error: string | null;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ArmorClassCalculator() {
  const character = useCharacterStore((s) => s.character);
  const setEquippedArmorId = useCharacterStore((s) => s.setEquippedArmorId);
  const setShieldEquipped = useCharacterStore((s) => s.setShieldEquipped);
  const setManualACOverride = useCharacterStore((s) => s.setManualACOverride);

  const [overrideState, setOverrideState] = useState<ManualOverrideState>({
    inputValue: character?.manualACOverride?.toString() ?? '',
    error: null,
  });

  if (!character) return null;

  const tint = getClassTint(character.class);

  // Computed AC (formula-based)
  const formulaAC = calculateAC(
    character.equippedArmorId,
    character.shieldEquipped,
    character.abilityScores,
    character.class
  );

  const displayAC = character.manualACOverride !== null ? character.manualACOverride : formulaAC;

  // Get current armor info
  const equippedArmor = character.equippedArmorId
    ? ARMOR_ITEMS.find((a) => a.id === character.equippedArmorId)
    : null;

  // Determine AC formula description
  function getACFormulaDescription(): string {
    const dexMod = Math.floor((character!.abilityScores.dex - 10) / 2);
    const conMod = Math.floor((character!.abilityScores.con - 10) / 2);
    const wisMod = Math.floor((character!.abilityScores.wis - 10) / 2);

    if (!equippedArmor) {
      if (character!.class === 'barbarian') {
        return `10 + DEX (${dexMod >= 0 ? '+' : ''}${dexMod}) + CON (${conMod >= 0 ? '+' : ''}${conMod})`;
      }
      if (character!.class === 'monk') {
        return `10 + DEX (${dexMod >= 0 ? '+' : ''}${dexMod}) + WIS (${wisMod >= 0 ? '+' : ''}${wisMod})`;
      }
      return `10 + DEX (${dexMod >= 0 ? '+' : ''}${dexMod})`;
    }

    if (equippedArmor.type === 'light') {
      return `${equippedArmor.name}: ${equippedArmor.baseAC} + DEX (${dexMod >= 0 ? '+' : ''}${dexMod})`;
    }
    if (equippedArmor.type === 'medium') {
      const cappedDex = Math.min(dexMod, 2);
      return `${equippedArmor.name}: ${equippedArmor.baseAC} + DEX capped at +2 (${cappedDex >= 0 ? '+' : ''}${cappedDex})`;
    }
    return `${equippedArmor.name}: ${equippedArmor.baseAC} (heavy, DEX ignored)`;
  }

  // Manual override handler
  function handleOverrideChange(value: string) {
    setOverrideState({ inputValue: value, error: null });

    if (value === '' || value === null) {
      setManualACOverride(null);
      return;
    }

    const parsed = parseInt(value, 10);

    if (isNaN(parsed) || value.trim() !== parsed.toString()) {
      setOverrideState({ inputValue: value, error: 'AC must be a whole number.' });
      return;
    }
    if (parsed < 1) {
      setOverrideState({ inputValue: value, error: 'AC must be at least 1.' });
      return;
    }
    if (parsed > 30) {
      setOverrideState({ inputValue: value, error: 'AC cannot exceed 30.' });
      return;
    }

    setManualACOverride(parsed);
  }

  function handleOverrideClear() {
    setOverrideState({ inputValue: '', error: null });
    setManualACOverride(null);
  }

  return (
    <div className="panel-card">
      <h2 className="section-header mb-4" style={{ color: tint }}>
        Armor Class
      </h2>

      {/* Main AC Display */}
      <div className="flex items-center gap-4 mb-4">
        <div
          className="flex flex-col items-center justify-center rounded-lg border-2 min-w-[72px] min-h-[72px] relative"
          style={{
            backgroundColor: '#1C1A15',
            borderColor: character.manualACOverride !== null ? '#4A6FA5' : '#C9A84C',
          }}
        >
          <span
            className="font-mono-dice font-bold leading-none"
            style={{ fontSize: '2rem', color: '#EDE8DC' }}
          >
            {displayAC}
          </span>
          <span className="text-xs mt-1" style={{ color: '#8A8070' }}>AC</span>
        </div>

        <div className="flex-1 min-w-0">
          {character.manualACOverride !== null && (
            <div
              className="flex items-center gap-1 mb-2 px-2 py-1 rounded text-xs"
              style={{
                backgroundColor: '#4A6FA522',
                border: '1px solid #4A6FA5',
                color: '#4A6FA5',
              }}
            >
              <CheckCircle size={12} />
              <span>Manual Override Active</span>
            </div>
          )}
          <p className="text-xs" style={{ color: '#8A8070' }}>
            {character.manualACOverride !== null
              ? `Formula would be: ${formulaAC}`
              : getACFormulaDescription()}
          </p>
          {character.shieldEquipped && (
            <p className="text-xs mt-1" style={{ color: '#C9A84C' }}>
              + Shield (+2)
            </p>
          )}
        </div>
      </div>

      {/* Armor Selector */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs mb-1" style={{ color: '#8A8070' }}>
            Armor Type
          </label>
          <select
            value={character.equippedArmorId ?? ''}
            onChange={(e) => setEquippedArmorId(e.target.value === '' ? null : e.target.value)}
            className="dnd-input text-sm"
            style={{ minHeight: '44px' }}
          >
            <option value="">Unarmored</option>
            <optgroup label="Light Armor">
              {ARMOR_ITEMS.filter((a) => a.type === 'light').map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (AC {a.baseAC} + DEX)
                </option>
              ))}
            </optgroup>
            <optgroup label="Medium Armor">
              {ARMOR_ITEMS.filter((a) => a.type === 'medium').map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (AC {a.baseAC} + DEX max 2)
                </option>
              ))}
            </optgroup>
            <optgroup label="Heavy Armor">
              {ARMOR_ITEMS.filter((a) => a.type === 'heavy').map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (AC {a.baseAC})
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Shield Toggle */}
        <div className="flex items-center gap-2" style={{ minHeight: '44px' }}>
          <button
            type="button"
            onClick={() => setShieldEquipped(!character.shieldEquipped)}
            className="flex items-center gap-2 px-3 py-2 rounded text-sm transition-all"
            style={{
              backgroundColor: character.shieldEquipped ? '#C9A84C22' : '#26231A',
              border: `1px solid ${character.shieldEquipped ? '#C9A84C' : '#3A3528'}`,
              color: character.shieldEquipped ? '#C9A84C' : '#8A8070',
              minHeight: '44px',
            }}
            aria-pressed={character.shieldEquipped}
          >
            <Shield size={14} />
            <span>Shield {character.shieldEquipped ? '(+2 equipped)' : '(not equipped)'}</span>
          </button>
        </div>

        {/* Manual Override */}
        <div>
          <label className="block text-xs mb-1" style={{ color: '#8A8070' }}>
            Manual AC Override
          </label>
          <div className="flex gap-2">
            <div className="flex-1">
              <input
                type="number"
                value={overrideState.inputValue}
                onChange={(e) => handleOverrideChange(e.target.value)}
                placeholder="Enter AC (1–30)"
                className="dnd-input text-sm"
                min={1}
                max={30}
                style={{
                  minHeight: '44px',
                  borderColor: overrideState.error ? '#B03030' : undefined,
                }}
              />
              {overrideState.error && (
                <div
                  className="flex items-center gap-1 mt-1 text-xs"
                  style={{ color: '#B03030' }}
                >
                  <AlertCircle size={12} />
                  <span>{overrideState.error}</span>
                </div>
              )}
            </div>
            {(overrideState.inputValue !== '' || character.manualACOverride !== null) && (
              <button
                type="button"
                onClick={handleOverrideClear}
                className="px-3 rounded text-sm"
                style={{
                  backgroundColor: '#26231A',
                  border: '1px solid #3A3528',
                  color: '#8A8070',
                  minHeight: '44px',
                  minWidth: '44px',
                }}
                title="Clear override"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
