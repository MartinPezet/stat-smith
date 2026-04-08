import type { ClassKey } from '../types';

/**
 * Spells Known tables for classes with a fixed number of known spells.
 * Index = level - 1 (0-based), value = max spells known at that level.
 */

/** Bard — 4 cantrips known, spells known table: */
export const BARD_SPELLS_KNOWN: readonly number[] = [
  4,  // L1
  5,  // L2
  6,  // L3
  7,  // L4
  8,  // L5
  9,  // L6
  10, // L7
  11, // L8
  12, // L9
  14, // L10
  15, // L11
  15, // L12
  16, // L13
  16, // L14
  17, // L15
  17, // L16
  18, // L17
  18, // L18
  19, // L19
  22, // L20
];

/** Sorcerer — 4 cantrips known, spells known table: */
export const SORCERER_SPELLS_KNOWN: readonly number[] = [
  2,  // L1
  3,  // L2
  4,  // L3
  5,  // L4
  6,  // L5
  7,  // L6
  8,  // L7
  9,  // L8
  10, // L9
  11, // L10
  12, // L11
  12, // L12
  13, // L13
  13, // L14
  14, // L15
  14, // L16
  15, // L17
  15, // L18
  15, // L19
  15, // L20
];

/** Warlock — 2 cantrips known, spells known table: */
export const WARLOCK_SPELLS_KNOWN: readonly number[] = [
  2,  // L1
  3,  // L2
  4,  // L3
  5,  // L4
  6,  // L5
  7,  // L6
  8,  // L7
  9,  // L8
  10, // L9
  10, // L10
  11, // L11
  11, // L12
  12, // L13
  12, // L14
  13, // L15
  13, // L16
  14, // L17
  14, // L18
  15, // L19
  15, // L20
];

/**
 * Preparation models for each class
 */
export type SpellPreparationModel =
  | 'spells-known'   // Bard, Sorcerer, Warlock — fixed number of known spells
  | 'prepared'       // Cleric, Druid — prepare from full class list; cap = mod + level
  | 'spellbook'      // Wizard — large spellbook; prepare subset; cap = intMod + level
  | 'half-prepared'  // Paladin, Ranger — prepare from full list; cap = mod + half-level
  | 'third-caster'   // Eldritch Knight, Arcane Trickster — spells known from partial list
  | 'none';          // No spellcasting

export function getPreparationModel(
  classKey: ClassKey,
  subclassKey: string | null
): SpellPreparationModel {
  switch (classKey) {
    case 'bard':
    case 'sorcerer':
    case 'warlock':
      return 'spells-known';
    case 'cleric':
    case 'druid':
      return 'prepared';
    case 'wizard':
      return 'spellbook';
    case 'paladin':
    case 'ranger':
      return 'half-prepared';
    case 'fighter':
      return subclassKey === 'eldritchKnight' ? 'third-caster' : 'none';
    case 'rogue':
      return subclassKey === 'arcaneTrickster' ? 'third-caster' : 'none';
    default:
      return 'none';
  }
}

/**
 * Get the maximum spells known count for classes with a spells-known model.
 * Returns null for classes that don't use this model.
 */
export function getSpellsKnownMax(classKey: ClassKey, level: number): number | null {
  const idx = Math.max(0, Math.min(19, level - 1));
  switch (classKey) {
    case 'bard':
      return BARD_SPELLS_KNOWN[idx];
    case 'sorcerer':
      return SORCERER_SPELLS_KNOWN[idx];
    case 'warlock':
      return WARLOCK_SPELLS_KNOWN[idx];
    default:
      return null;
  }
}

/**
 * Get the prepared spell cap for prepared/half-prepared/spellbook casters.
 */
export function getPreparedSpellCap(
  classKey: ClassKey,
  level: number,
  spellcastingAbilityModifier: number
): number | null {
  switch (classKey) {
    case 'cleric':
    case 'druid':
      return Math.max(1, spellcastingAbilityModifier + level);
    case 'wizard':
      return Math.max(1, spellcastingAbilityModifier + level);
    case 'paladin':
      return Math.max(1, spellcastingAbilityModifier + Math.floor(level / 2));
    case 'ranger':
      return Math.max(1, spellcastingAbilityModifier + Math.floor(level / 2));
    default:
      return null;
  }
}
