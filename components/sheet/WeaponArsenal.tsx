'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Swords, Search, AlertCircle } from 'lucide-react';
import { useCharacterStore } from '@/store/characterStore';
import {
  getWeaponAttackBonus,
  getWeaponAttackAbilityMod,
  rollDamageDice,
  formatModifier,
} from '@/lib/calculations';
import { WEAPON_COMPENDIUM, DAMAGE_TYPES } from '@/lib/data/weapons';
import { getClassTint } from '@/lib/data/classes';
import type { DamageType, WeaponProperty, Weapon } from '@/lib/types';
import type { WeaponCompendiumEntry } from '@/lib/data/weapons';
import type { RollLogEntry } from '@/lib/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RollResult {
  rollId: string; // unique per roll for AnimatePresence key
  weaponId: string;
  weaponName: string;
  d20: number;
  attackBonus: number;
  attackTotal: number;
  isCrit: boolean;
  isCritMiss: boolean;
  damageDice: number[];
  damageModifier: number;
  damageTotal: number;
  damageDiceStr: string;
}

interface CustomWeaponFormState {
  name: string;
  damageDice: string;
  damageType: DamageType;
  range: string;
  proficient: boolean;
  properties: WeaponProperty[];
  // validation
  errors: Partial<Record<'name' | 'damageDice' | 'damageType' | 'range', string>>;
}

type PanelTab = 'arsenal' | 'compendium' | 'custom';

// ─── Roll Result Card ─────────────────────────────────────────────────────────

interface RollResultCardProps {
  result: RollResult;
  onClose: () => void;
}

function RollResultCard({ result, onClose }: RollResultCardProps) {
  return (
    <motion.div
      key={result.weaponId + result.d20}
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 4 }}
      transition={{ duration: 0.2 }}
      className="rounded-lg p-4 mb-3"
      style={{
        backgroundColor: result.isCrit
          ? '#1A1500'
          : result.isCritMiss
          ? '#1A0800'
          : '#1C1A15',
        border: `1px solid ${result.isCrit ? '#C9A84C' : result.isCritMiss ? '#B03030' : '#3A3528'}`,
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="font-cinzel text-xs uppercase tracking-wider" style={{ color: '#8A8070' }}>
          {result.weaponName}
        </span>
        {result.isCrit && (
          <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: '#C9A84C22', color: '#C9A84C', border: '1px solid #C9A84C' }}>
            Critical Hit!
          </span>
        )}
        {result.isCritMiss && (
          <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: '#B0303022', color: '#B03030', border: '1px solid #B03030' }}>
            Critical Miss
          </span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="text-xs ml-2"
          style={{ color: '#8A8070', background: 'none', border: 'none', cursor: 'pointer' }}
          aria-label="Close roll result"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Attack Roll */}
        <div
          className="rounded p-3 text-center"
          style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
        >
          <p className="text-xs mb-1" style={{ color: '#8A8070' }}>Attack Roll</p>
          <p
            className="font-mono-dice font-bold"
            style={{
              fontSize: '1.5rem',
              color: result.isCrit ? '#C9A84C' : result.isCritMiss ? '#B03030' : '#EDE8DC',
            }}
          >
            {result.attackTotal}
          </p>
          <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
            d20({result.d20}) {result.attackBonus >= 0 ? '+' : ''}{result.attackBonus}
          </p>
        </div>

        {/* Damage Roll */}
        <div
          className="rounded p-3 text-center"
          style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
        >
          <p className="text-xs mb-1" style={{ color: '#8A8070' }}>
            Damage{result.isCrit ? ' (Crit×2 dice)' : ''}
          </p>
          <p
            className="font-mono-dice font-bold"
            style={{ fontSize: '1.5rem', color: result.isCrit ? '#C9A84C' : '#EDE8DC' }}
          >
            {result.damageTotal}
          </p>
          <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
            [{result.damageDice.join('+')}]
            {result.damageModifier !== 0 && ` ${result.damageModifier >= 0 ? '+' : ''}${result.damageModifier}`}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Weapon Row ───────────────────────────────────────────────────────────────

interface WeaponRowProps {
  weapon: Weapon;
  attackBonus: number;
  onRoll: (weapon: Weapon) => void;
  onRemove: (weaponId: string) => void;
  onToggleProficiency: (weaponId: string) => void;
}

function WeaponRow({ weapon, attackBonus, onRoll, onRemove, onToggleProficiency }: WeaponRowProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div
      className="flex flex-wrap items-center gap-2 p-3 rounded"
      style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
    >
      {/* Name + proficiency */}
      <div className="flex-1 min-w-[120px]">
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-sm font-medium" style={{ color: '#EDE8DC' }}>{weapon.name}</span>
          {!weapon.proficient && (
            <span
              className="text-xs px-1 rounded"
              style={{ backgroundColor: '#B0303022', color: '#B03030', border: '1px solid #B03030' }}
            >
              not proficient
            </span>
          )}
          {weapon.isCustom && (
            <span
              className="text-xs px-1 rounded"
              style={{ backgroundColor: '#7A623222', color: '#7A6232', border: '1px solid #7A6232' }}
            >
              custom
            </span>
          )}
        </div>
        <p className="text-xs mt-0.5" style={{ color: '#8A8070' }}>
          {weapon.damageDice} {weapon.damageType} · {weapon.range}
        </p>
        <p className="text-xs" style={{ color: '#8A8070' }}>
          {weapon.properties.join(', ') || 'no special properties'}
        </p>
      </div>

      {/* Attack bonus */}
      <div className="text-center min-w-[60px]">
        <p className="text-xs" style={{ color: '#8A8070' }}>Attack</p>
        <p
          className="font-mono-dice font-bold text-sm"
          style={{ color: '#C9A84C' }}
        >
          {formatModifier(attackBonus)}
        </p>
      </div>

      {/* Dice expression */}
      <div className="text-center min-w-[60px]">
        <p className="text-xs" style={{ color: '#8A8070' }}>Damage</p>
        <p
          className="font-mono-dice text-sm"
          style={{ color: '#EDE8DC' }}
        >
          {weapon.damageDice}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {/* Roll button */}
        <button
          type="button"
          onClick={() => onRoll(weapon)}
          className="flex items-center gap-1 px-3 py-2 rounded text-sm transition-all"
          style={{
            backgroundColor: '#C9A84C22',
            border: '1px solid #C9A84C',
            color: '#C9A84C',
            minWidth: '44px',
            minHeight: '44px',
          }}
          title={`Roll attack with ${weapon.name}`}
        >
          <Swords size={14} />
          <span className="hidden sm:inline">Roll</span>
        </button>

        {/* Proficiency toggle */}
        <button
          type="button"
          onClick={() => onToggleProficiency(weapon.id)}
          className="px-2 py-2 rounded text-xs transition-all"
          style={{
            backgroundColor: weapon.proficient ? '#4A8C5C22' : '#26231A',
            border: `1px solid ${weapon.proficient ? '#4A8C5C' : '#3A3528'}`,
            color: weapon.proficient ? '#4A8C5C' : '#8A8070',
            minWidth: '44px',
            minHeight: '44px',
          }}
          title={weapon.proficient ? 'Remove proficiency' : 'Add proficiency'}
        >
          {weapon.proficient ? '✓' : 'Prof'}
        </button>

        {/* Delete */}
        {showDeleteConfirm ? (
          <>
            <button
              type="button"
              onClick={() => onRemove(weapon.id)}
              className="px-2 py-2 rounded text-xs"
              style={{
                backgroundColor: '#B0303022',
                border: '1px solid #B03030',
                color: '#B03030',
                minWidth: '44px',
                minHeight: '44px',
              }}
              title="Confirm removal"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(false)}
              className="px-2 py-2 rounded text-xs"
              style={{
                backgroundColor: '#26231A',
                border: '1px solid #3A3528',
                color: '#8A8070',
                minWidth: '44px',
                minHeight: '44px',
              }}
              title="Cancel"
            >
              No
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 rounded transition-all"
            style={{
              backgroundColor: '#26231A',
              border: '1px solid #3A3528',
              color: '#8A8070',
              minWidth: '44px',
              minHeight: '44px',
            }}
            title={`Remove ${weapon.name}`}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Compendium Picker ────────────────────────────────────────────────────────

interface CompendiumPickerProps {
  existingWeaponNames: string[];
  onAdd: (entry: WeaponCompendiumEntry) => void;
}

function CompendiumPicker({ existingWeaponNames, onAdd }: CompendiumPickerProps) {
  const [search, setSearch] = useState('');
  const [confirmDuplicate, setConfirmDuplicate] = useState<WeaponCompendiumEntry | null>(null);

  const filtered = WEAPON_COMPENDIUM.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  function handleAdd(entry: WeaponCompendiumEntry) {
    const isDuplicate = existingWeaponNames.some(
      (n) => n.toLowerCase() === entry.name.toLowerCase()
    );
    if (isDuplicate) {
      setConfirmDuplicate(entry);
      return;
    }
    onAdd(entry);
  }

  return (
    <div>
      {/* Search */}
      <div className="relative mb-3">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2"
          style={{ color: '#8A8070' }}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search weapons..."
          className="dnd-input pl-8 text-sm"
          style={{ minHeight: '44px' }}
        />
      </div>

      {/* Duplicate confirm */}
      {confirmDuplicate && (
        <div
          className="mb-3 p-3 rounded text-sm"
          style={{ backgroundColor: '#8C6C0022', border: '1px solid #C9A84C', color: '#C9A84C' }}
        >
          <p className="mb-2">
            You already have &ldquo;{confirmDuplicate.name}&rdquo; in your arsenal. Add another copy?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { onAdd(confirmDuplicate); setConfirmDuplicate(null); }}
              className="px-3 py-1 rounded text-xs"
              style={{ backgroundColor: '#C9A84C', color: '#0F0E0C' }}
            >
              Add Copy
            </button>
            <button
              type="button"
              onClick={() => setConfirmDuplicate(null)}
              className="px-3 py-1 rounded text-xs"
              style={{ backgroundColor: '#26231A', border: '1px solid #3A3528', color: '#8A8070' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <div
          className="py-8 text-center text-sm"
          style={{ color: '#8A8070' }}
        >
          No weapons found
        </div>
      ) : (
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between p-2 rounded"
              style={{ backgroundColor: '#1C1A15', border: '1px solid #3A3528' }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm" style={{ color: '#EDE8DC' }}>{entry.name}</p>
                <p className="text-xs" style={{ color: '#8A8070' }}>
                  {entry.damageDice} {entry.damageType} · {entry.isMartial ? 'Martial' : 'Simple'}
                  {entry.properties.length > 0 && ` · ${entry.properties.join(', ')}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleAdd(entry)}
                className="ml-2 px-3 py-1 rounded text-xs flex-shrink-0"
                style={{
                  backgroundColor: '#C9A84C22',
                  border: '1px solid #C9A84C',
                  color: '#C9A84C',
                  minWidth: '44px',
                  minHeight: '36px',
                }}
              >
                Add
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Custom Weapon Form ───────────────────────────────────────────────────────

const DAMAGE_DICE_PATTERN = /^\d+d\d+$/i;
const ALL_PROPERTIES: WeaponProperty[] = [
  'finesse', 'ranged', 'thrown', 'versatile', 'two-handed',
  'light', 'heavy', 'reach', 'loading',
];

interface CustomWeaponFormProps {
  existingWeaponNames: string[];
  onAdd: (weapon: Omit<Weapon, 'id'>) => void;
}

function CustomWeaponForm({ existingWeaponNames, onAdd }: CustomWeaponFormProps) {
  const [form, setForm] = useState<CustomWeaponFormState>({
    name: '',
    damageDice: '',
    damageType: 'slashing',
    range: '5 ft',
    proficient: true,
    properties: [],
    errors: {},
  });
  const [showDuplicateConfirm, setShowDuplicateConfirm] = useState(false);

  function validate(): boolean {
    const errors: CustomWeaponFormState['errors'] = {};
    if (!form.name.trim()) errors.name = 'Name is required.';
    if (!form.damageDice.trim()) {
      errors.damageDice = 'Damage dice is required.';
    } else if (!DAMAGE_DICE_PATTERN.test(form.damageDice.trim())) {
      errors.damageDice = 'Use standard notation, e.g. 1d8 or 2d6.';
    }
    if (!form.range.trim()) errors.range = 'Range is required.';
    setForm((prev) => ({ ...prev, errors }));
    return Object.keys(errors).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;

    const isDuplicate = existingWeaponNames.some(
      (n) => n.toLowerCase() === form.name.trim().toLowerCase()
    );
    if (isDuplicate && !showDuplicateConfirm) {
      setShowDuplicateConfirm(true);
      return;
    }

    onAdd({
      name: form.name.trim(),
      damageDice: form.damageDice.trim().toLowerCase(),
      damageType: form.damageType,
      properties: form.properties,
      range: form.range.trim(),
      proficient: form.proficient,
      isCustom: true,
      sourceId: null,
    });

    // Reset form
    setForm({
      name: '',
      damageDice: '',
      damageType: 'slashing',
      range: '5 ft',
      proficient: true,
      properties: [],
      errors: {},
    });
    setShowDuplicateConfirm(false);
  }

  function toggleProperty(prop: WeaponProperty) {
    setForm((prev) => ({
      ...prev,
      properties: prev.properties.includes(prop)
        ? prev.properties.filter((p) => p !== prop)
        : [...prev.properties, prop],
    }));
  }

  return (
    <div className="space-y-3">
      {/* Weapon Name */}
      <div>
        <label className="block text-xs mb-1" style={{ color: '#8A8070' }}>
          Weapon Name <span style={{ color: '#B03030' }}>*</span>
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value, errors: { ...prev.errors, name: undefined } }))}
          placeholder="e.g. Flame Tongue Longsword"
          className="dnd-input text-sm"
          style={{
            minHeight: '44px',
            borderColor: form.errors.name ? '#B03030' : undefined,
          }}
        />
        {form.errors.name && (
          <p className="text-xs mt-1 flex items-center gap-1" style={{ color: '#B03030' }}>
            <AlertCircle size={12} /> {form.errors.name}
          </p>
        )}
      </div>

      {/* Damage Dice */}
      <div>
        <label className="block text-xs mb-1" style={{ color: '#8A8070' }}>
          Damage Dice <span style={{ color: '#B03030' }}>*</span>
          <span className="ml-1 text-xs" style={{ color: '#8A8070' }}>(e.g. 1d8, 2d6)</span>
        </label>
        <input
          type="text"
          value={form.damageDice}
          onChange={(e) => setForm((prev) => ({ ...prev, damageDice: e.target.value, errors: { ...prev.errors, damageDice: undefined } }))}
          placeholder="1d8"
          className="dnd-input text-sm font-mono-dice"
          style={{
            minHeight: '44px',
            borderColor: form.errors.damageDice ? '#B03030' : undefined,
          }}
        />
        {form.errors.damageDice && (
          <p className="text-xs mt-1 flex items-center gap-1" style={{ color: '#B03030' }}>
            <AlertCircle size={12} /> {form.errors.damageDice}
          </p>
        )}
      </div>

      {/* Damage Type */}
      <div>
        <label className="block text-xs mb-1" style={{ color: '#8A8070' }}>
          Damage Type <span style={{ color: '#B03030' }}>*</span>
        </label>
        <select
          value={form.damageType}
          onChange={(e) => setForm((prev) => ({ ...prev, damageType: e.target.value as DamageType }))}
          className="dnd-input text-sm"
          style={{ minHeight: '44px' }}
        >
          {DAMAGE_TYPES.map((dt) => (
            <option key={dt} value={dt}>
              {dt.charAt(0).toUpperCase() + dt.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Range */}
      <div>
        <label className="block text-xs mb-1" style={{ color: '#8A8070' }}>
          Range <span style={{ color: '#B03030' }}>*</span>
        </label>
        <input
          type="text"
          value={form.range}
          onChange={(e) => setForm((prev) => ({ ...prev, range: e.target.value, errors: { ...prev.errors, range: undefined } }))}
          placeholder="5 ft"
          className="dnd-input text-sm"
          style={{
            minHeight: '44px',
            borderColor: form.errors.range ? '#B03030' : undefined,
          }}
        />
        {form.errors.range && (
          <p className="text-xs mt-1 flex items-center gap-1" style={{ color: '#B03030' }}>
            <AlertCircle size={12} /> {form.errors.range}
          </p>
        )}
      </div>

      {/* Properties */}
      <div>
        <label className="block text-xs mb-1" style={{ color: '#8A8070' }}>Properties</label>
        <div className="flex flex-wrap gap-1">
          {ALL_PROPERTIES.map((prop) => (
            <button
              key={prop}
              type="button"
              onClick={() => toggleProperty(prop)}
              className="px-2 py-1 rounded text-xs transition-all"
              style={{
                backgroundColor: form.properties.includes(prop) ? '#C9A84C22' : '#26231A',
                border: `1px solid ${form.properties.includes(prop) ? '#C9A84C' : '#3A3528'}`,
                color: form.properties.includes(prop) ? '#C9A84C' : '#8A8070',
                minHeight: '32px',
              }}
            >
              {prop}
            </button>
          ))}
        </div>
      </div>

      {/* Proficiency */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="custom-proficient"
          checked={form.proficient}
          onChange={(e) => setForm((prev) => ({ ...prev, proficient: e.target.checked }))}
          style={{ width: '18px', height: '18px', accentColor: '#C9A84C' }}
        />
        <label htmlFor="custom-proficient" className="text-sm" style={{ color: '#EDE8DC' }}>
          Proficient with this weapon
        </label>
      </div>

      {/* Duplicate warning */}
      {showDuplicateConfirm && (
        <div
          className="p-3 rounded text-sm"
          style={{ backgroundColor: '#8C6C0022', border: '1px solid #C9A84C', color: '#C9A84C' }}
        >
          <p className="mb-2">A weapon named &ldquo;{form.name.trim()}&rdquo; already exists. Add anyway?</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              className="px-3 py-1 rounded text-xs"
              style={{ backgroundColor: '#C9A84C', color: '#0F0E0C' }}
            >
              Add Anyway
            </button>
            <button
              type="button"
              onClick={() => setShowDuplicateConfirm(false)}
              className="px-3 py-1 rounded text-xs"
              style={{ backgroundColor: '#26231A', border: '1px solid #3A3528', color: '#8A8070' }}
            >
              Rename First
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full py-2 rounded text-sm font-medium transition-all"
        style={{
          backgroundColor: '#C9A84C',
          color: '#0F0E0C',
          minHeight: '44px',
        }}
      >
        Add Custom Weapon
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WeaponArsenal() {
  const character = useCharacterStore((s) => s.character);
  const addWeapon = useCharacterStore((s) => s.addWeapon);
  const removeWeapon = useCharacterStore((s) => s.removeWeapon);
  const toggleWeaponProficiency = useCharacterStore((s) => s.toggleWeaponProficiency);
  const addToRollLog = useCharacterStore((s) => s.addToRollLog);

  const [activeTab, setActiveTab] = useState<PanelTab>('arsenal');
  const [activeRoll, setActiveRoll] = useState<RollResult | null>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);

  const handleRoll = useCallback(
    (weapon: Weapon) => {
      if (!character) return;

      const attackBonus = getWeaponAttackBonus(weapon, character.abilityScores, character.level);
      const abilityMod = getWeaponAttackAbilityMod(weapon, character.abilityScores);

      // Roll d20
      const d20 = Math.floor(Math.random() * 20) + 1;
      const isCrit = d20 === 20;
      const isCritMiss = d20 === 1;

      // Roll damage
      const dmg = rollDamageDice(weapon.damageDice, abilityMod, isCrit);

      // Unique roll ID ensures AnimatePresence re-animates on rapid successive clicks
      const rollId = `${weapon.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

      const result: RollResult = {
        rollId,
        weaponId: weapon.id,
        weaponName: weapon.name,
        d20,
        attackBonus,
        attackTotal: d20 + attackBonus,
        isCrit,
        isCritMiss,
        damageDice: dmg.dice,
        damageModifier: dmg.modifier,
        damageTotal: dmg.total,
        damageDiceStr: weapon.damageDice,
      };

      setActiveRoll(result);

      // Log entry
      const logEntry: RollLogEntry = {
        id: rollId,
        timestamp: Date.now(),
        weaponName: weapon.name,
        attackRoll: {
          d20Result: d20,
          bonus: attackBonus,
          total: d20 + attackBonus,
          isCrit,
          isCritMiss,
        },
        damageRoll: {
          dice: dmg.dice,
          modifier: dmg.modifier,
          total: dmg.total,
          damageDice: weapon.damageDice,
          isCrit,
        },
        damageType: weapon.damageType,
      };

      addToRollLog(logEntry);
    },
    [character, addToRollLog]
  );

  if (!character) return null;

  const tint = getClassTint(character.class);
  const existingWeaponNames = character.weapons.map((w) => w.name);

  function handleAddFromCompendium(entry: WeaponCompendiumEntry) {
    addWeapon({
      name: entry.name,
      damageDice: entry.damageDice,
      damageType: entry.damageType,
      properties: entry.properties,
      range: entry.range,
      proficient: true,
      isCustom: false,
      sourceId: entry.id,
    });
    setShowAddPanel(false);
    setActiveTab('arsenal');
  }

  function handleAddCustom(weapon: Omit<Weapon, 'id'>) {
    addWeapon(weapon);
    setShowAddPanel(false);
    setActiveTab('arsenal');
  }

  return (
    <div className="panel-card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-header" style={{ color: tint }}>
          Weapon Arsenal
        </h2>
        <button
          type="button"
          onClick={() => setShowAddPanel((prev) => !prev)}
          className="flex items-center gap-1 px-3 py-2 rounded text-sm transition-all"
          style={{
            backgroundColor: showAddPanel ? '#C9A84C' : '#C9A84C22',
            border: '1px solid #C9A84C',
            color: showAddPanel ? '#0F0E0C' : '#C9A84C',
            minHeight: '44px',
          }}
        >
          <Plus size={14} />
          <span>{showAddPanel ? 'Cancel' : 'Add Weapon'}</span>
        </button>
      </div>

      {/* Active roll result */}
      <AnimatePresence mode="wait">
        {activeRoll && (
          <RollResultCard
            key={`${activeRoll.weaponId}-${activeRoll.d20}-${activeRoll.attackTotal}`}
            result={activeRoll}
            onClose={() => setActiveRoll(null)}
          />
        )}
      </AnimatePresence>

      {/* Add weapon panel */}
      <AnimatePresence>
        {showAddPanel && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              className="mb-4 rounded-lg p-4"
              style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
            >
              {/* Tab Bar */}
              <div className="flex gap-1 mb-4">
                {(['compendium', 'custom'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className="flex-1 py-2 rounded text-xs font-medium transition-all"
                    style={{
                      backgroundColor: activeTab === tab ? '#C9A84C' : '#1C1A15',
                      color: activeTab === tab ? '#0F0E0C' : '#8A8070',
                      border: `1px solid ${activeTab === tab ? '#C9A84C' : '#3A3528'}`,
                      minHeight: '44px',
                    }}
                  >
                    {tab === 'compendium' ? 'From Compendium' : 'Custom Weapon'}
                  </button>
                ))}
              </div>

              {activeTab === 'compendium' && (
                <CompendiumPicker
                  existingWeaponNames={existingWeaponNames}
                  onAdd={handleAddFromCompendium}
                />
              )}
              {activeTab === 'custom' && (
                <CustomWeaponForm
                  existingWeaponNames={existingWeaponNames}
                  onAdd={handleAddCustom}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Weapon List */}
      {character.weapons.length === 0 ? (
        <div
          className="py-8 text-center text-sm"
          style={{ color: '#8A8070' }}
        >
          No weapons in arsenal. Add a weapon to get started.
        </div>
      ) : (
        <div className="space-y-2">
          {character.weapons.map((weapon) => {
            const attackBonus = getWeaponAttackBonus(
              weapon,
              character.abilityScores,
              character.level
            );
            return (
              <WeaponRow
                key={weapon.id}
                weapon={weapon}
                attackBonus={attackBonus}
                onRoll={handleRoll}
                onRemove={removeWeapon}
                onToggleProficiency={toggleWeaponProficiency}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
