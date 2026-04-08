'use client';

import { useCharacterStore } from '@/store/characterStore';
import { getClassTint } from '@/lib/data/classes';
import { getPassivePerception, getProficiencyBonus } from '@/lib/calculations';
import { getSpellcastingType } from '@/lib/data/spellSlots';
import CharacterHeader from './CharacterHeader';
import AbilityScores from './AbilityScores';
import SavingThrowsSkills from './SavingThrowsSkills';
import HPTracker from './HPTracker';
// Sprint 2 components
import ArmorClassCalculator from './ArmorClassCalculator';
import WeaponArsenal from './WeaponArsenal';
import ClassFeatures from './ClassFeatures';
import InitiativeSpeedPanel from './InitiativeSpeedPanel';
import RestSystem from './RestSystem';
// Sprint 3 components
import SpellcastingPanel from './SpellcastingPanel';
import SubclassSelector from './SubclassSelector';

export default function CharacterSheet() {
  const character = useCharacterStore((s) => s.character);
  const storageWarning = useCharacterStore((s) => s.storageWarning);
  const dismissStorageWarning = useCharacterStore((s) => s.dismissStorageWarning);

  if (!character) return null;

  const tint = getClassTint(character.class);
  const profBonus = getProficiencyBonus(character.level);
  const passivePerception = getPassivePerception(
    character.abilityScores,
    character.skillProficiencies,
    character.level
  );

  const hasSpellcasting = !!getSpellcastingType(character.class, character.subclass);

  return (
    <div
      className="min-h-screen p-4"
      style={{
        backgroundColor: '#0F0E0C',
        ['--class-tint' as string]: tint,
      }}
    >
      {/* Storage warning banner */}
      {storageWarning && (
        <div
          className="mb-4 px-4 py-2 rounded flex items-center justify-between"
          style={{
            backgroundColor: '#8C6C0022',
            border: '1px solid #8C6C00',
            color: '#C9A84C',
          }}
        >
          <span className="text-sm">⚠ {storageWarning}</span>
          <button
            type="button"
            onClick={dismissStorageWarning}
            className="text-xs ml-4"
            style={{ color: '#8A8070', cursor: 'pointer', background: 'none', border: 'none' }}
          >
            ✕
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Character Header */}
        <CharacterHeader />

        {/* Subclass Selector — shown just below header */}
        <div
          className="panel-card mb-4 flex items-center gap-6 flex-wrap"
          style={{ paddingTop: 12, paddingBottom: 12 }}
        >
          <SubclassSelector />
          <div className="flex items-center gap-2 text-xs">
            <span style={{ color: '#8A8070' }}>Proficiency Bonus</span>
            <span className="font-mono-dice font-bold" style={{ color: '#C9A84C' }}>+{profBonus}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span style={{ color: '#8A8070' }}>Passive Perception</span>
            <span className="font-mono-dice font-bold" style={{ color: '#EDE8DC' }}>{passivePerception}</span>
          </div>
        </div>

        {/* ── Row 1: Ability Scores · HP · Saves/Skills ─────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Left: Ability Scores */}
          <div>
            <AbilityScores />
          </div>

          {/* Center: HP Tracker */}
          <div>
            <HPTracker />
          </div>

          {/* Right: Saving Throws & Skills */}
          <div>
            <SavingThrowsSkills />
          </div>
        </div>

        {/* ── Row 2: Combat Panels ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* AC Calculator */}
          <div>
            <ArmorClassCalculator />
          </div>

          {/* Initiative & Speed + Rest */}
          <div className="space-y-4">
            <InitiativeSpeedPanel />
            <RestSystem />
          </div>

          {/* Class Features */}
          <div>
            <ClassFeatures />
          </div>
        </div>

        {/* ── Row 3: Weapon Arsenal (full width) ────────────────────────── */}
        <div className="mb-4">
          <WeaponArsenal />
        </div>

        {/* ── Row 4: Spellcasting Panel (gated by class) ───────────────── */}
        {hasSpellcasting && (
          <div className="mb-4">
            <SpellcastingPanel />
          </div>
        )}
      </div>
    </div>
  );
}
