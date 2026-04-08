/**
 * Official D&D 5e Spell Slot Tables
 * Indexed by [level - 1] (0-based), each array = slots per spell level (1st-9th)
 */

/** Full Casters: Bard, Cleric, Druid, Sorcerer, Wizard */
export const FULL_CASTER_SLOTS: readonly number[][] = [
  // L1
  [2, 0, 0, 0, 0, 0, 0, 0, 0],
  // L2
  [3, 0, 0, 0, 0, 0, 0, 0, 0],
  // L3
  [4, 2, 0, 0, 0, 0, 0, 0, 0],
  // L4
  [4, 3, 0, 0, 0, 0, 0, 0, 0],
  // L5
  [4, 3, 2, 0, 0, 0, 0, 0, 0],
  // L6
  [4, 3, 3, 0, 0, 0, 0, 0, 0],
  // L7
  [4, 3, 3, 1, 0, 0, 0, 0, 0],
  // L8
  [4, 3, 3, 2, 0, 0, 0, 0, 0],
  // L9
  [4, 3, 3, 3, 1, 0, 0, 0, 0],
  // L10
  [4, 3, 3, 3, 2, 0, 0, 0, 0],
  // L11
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  // L12
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  // L13
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  // L14
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  // L15
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  // L16
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  // L17
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  // L18
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  // L19
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  // L20
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

/** Half Casters: Paladin, Ranger — no slots at level 1, start level 2 */
export const HALF_CASTER_SLOTS: readonly number[][] = [
  // L1
  [0, 0, 0, 0, 0],
  // L2
  [2, 0, 0, 0, 0],
  // L3
  [3, 0, 0, 0, 0],
  // L4
  [3, 0, 0, 0, 0],
  // L5
  [4, 2, 0, 0, 0],
  // L6
  [4, 2, 0, 0, 0],
  // L7
  [4, 3, 0, 0, 0],
  // L8
  [4, 3, 0, 0, 0],
  // L9
  [4, 3, 2, 0, 0],
  // L10
  [4, 3, 2, 0, 0],
  // L11
  [4, 3, 3, 0, 0],
  // L12
  [4, 3, 3, 0, 0],
  // L13
  [4, 3, 3, 1, 0],
  // L14
  [4, 3, 3, 1, 0],
  // L15
  [4, 3, 3, 2, 0],
  // L16
  [4, 3, 3, 2, 0],
  // L17
  [4, 3, 3, 3, 1],
  // L18
  [4, 3, 3, 3, 1],
  // L19
  [4, 3, 3, 3, 2],
  // L20
  [4, 3, 3, 3, 2],
];

/** One-Third Casters: Eldritch Knight (Fighter), Arcane Trickster (Rogue) */
export const THIRD_CASTER_SLOTS: readonly number[][] = [
  // L1
  [0, 0, 0, 0],
  // L2
  [0, 0, 0, 0],
  // L3
  [2, 0, 0, 0],
  // L4
  [3, 0, 0, 0],
  // L5
  [3, 0, 0, 0],
  // L6
  [3, 0, 0, 0],
  // L7
  [4, 2, 0, 0],
  // L8
  [4, 2, 0, 0],
  // L9
  [4, 2, 0, 0],
  // L10
  [4, 3, 0, 0],
  // L11
  [4, 3, 0, 0],
  // L12
  [4, 3, 0, 0],
  // L13
  [4, 3, 2, 0],
  // L14
  [4, 3, 2, 0],
  // L15
  [4, 3, 2, 0],
  // L16
  [4, 3, 3, 0],
  // L17
  [4, 3, 3, 0],
  // L18
  [4, 3, 3, 0],
  // L19
  [4, 3, 3, 1],
  // L20
  [4, 3, 3, 1],
];

/**
 * Warlock Pact Magic: { slots, slotLevel }
 * Indexed by [level - 1]
 */
export const PACT_MAGIC_TABLE: readonly { slots: number; slotLevel: number }[] = [
  { slots: 1, slotLevel: 1 }, // L1
  { slots: 2, slotLevel: 1 }, // L2
  { slots: 2, slotLevel: 2 }, // L3
  { slots: 2, slotLevel: 2 }, // L4
  { slots: 2, slotLevel: 3 }, // L5
  { slots: 2, slotLevel: 3 }, // L6
  { slots: 2, slotLevel: 4 }, // L7
  { slots: 2, slotLevel: 4 }, // L8
  { slots: 2, slotLevel: 5 }, // L9
  { slots: 2, slotLevel: 5 }, // L10
  { slots: 3, slotLevel: 5 }, // L11
  { slots: 3, slotLevel: 5 }, // L12
  { slots: 3, slotLevel: 5 }, // L13
  { slots: 3, slotLevel: 5 }, // L14
  { slots: 3, slotLevel: 5 }, // L15
  { slots: 3, slotLevel: 5 }, // L16
  { slots: 4, slotLevel: 5 }, // L17
  { slots: 4, slotLevel: 5 }, // L18
  { slots: 4, slotLevel: 5 }, // L19
  { slots: 4, slotLevel: 5 }, // L20
];

/**
 * Get spell slots for a given class and character level.
 * Returns an array of [1st, 2nd, ..., 9th] slot counts (9 entries for full/pact, fewer for others).
 * For Warlock, returns standard format but handled separately.
 */
export type SpellcastingType = 'full' | 'half' | 'third' | 'pact' | null;

import type { ClassKey } from '../types';

export function getSpellcastingType(
  classKey: ClassKey,
  subclassKey?: string | null
): SpellcastingType {
  switch (classKey) {
    case 'bard':
    case 'cleric':
    case 'druid':
    case 'sorcerer':
    case 'wizard':
      return 'full';
    case 'paladin':
    case 'ranger':
      return 'half';
    case 'warlock':
      return 'pact';
    case 'fighter':
      return subclassKey === 'eldritchKnight' ? 'third' : null;
    case 'rogue':
      return subclassKey === 'arcaneTrickster' ? 'third' : null;
    case 'barbarian':
    case 'monk':
      return null;
    default:
      return null;
  }
}

/**
 * Returns standard slot array (length 9) for full/half/third casters.
 * Padded with zeros to always be 9 elements.
 */
export function getStandardSlots(
  classKey: ClassKey,
  level: number,
  subclassKey?: string | null
): number[] {
  const type = getSpellcastingType(classKey, subclassKey);
  const idx = Math.max(0, Math.min(19, level - 1));

  if (type === 'full') {
    const row = FULL_CASTER_SLOTS[idx];
    return [...row];
  }
  if (type === 'half') {
    const row = HALF_CASTER_SLOTS[idx];
    // Pad to 9 elements
    const padded = [...row];
    while (padded.length < 9) padded.push(0);
    return padded;
  }
  if (type === 'third') {
    const row = THIRD_CASTER_SLOTS[idx];
    const padded = [...row];
    while (padded.length < 9) padded.push(0);
    return padded;
  }
  // null or pact
  return [0, 0, 0, 0, 0, 0, 0, 0, 0];
}

/**
 * Get Pact Magic state for Warlock
 */
export function getPactMagicSlots(level: number): { slots: number; slotLevel: number } {
  const idx = Math.max(0, Math.min(19, level - 1));
  return PACT_MAGIC_TABLE[idx];
}
