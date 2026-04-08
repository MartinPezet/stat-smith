/**
 * Spell Slot Table Accuracy Tests
 *
 * Asserts that spell slot arrays match the official D&D 5e tables for:
 *   - Full casters (Wizard) at levels 1, 2, 5, 10, 17, 20
 *   - Half casters (Paladin) at levels 1, 2, 5, 10, 17, 20
 *   - One-third casters (Eldritch Knight) at levels 1, 2, 3, 5, 10, 17, 20
 *   - Warlock Pact Magic at levels 1, 2, 5, 10, 17, 20
 */

import { describe, it, expect } from 'vitest';
import {
  FULL_CASTER_SLOTS,
  HALF_CASTER_SLOTS,
  THIRD_CASTER_SLOTS,
  PACT_MAGIC_TABLE,
  getStandardSlots,
  getPactMagicSlots,
} from '../lib/data/spellSlots';

// ─── Full Caster (Wizard / Bard / Cleric / Druid / Sorcerer) ─────────────────

describe('Full Caster Spell Slots (Wizard)', () => {
  it('Level 1: 2 first-level slots, no higher', () => {
    const slots = getStandardSlots('wizard', 1);
    expect(slots).toEqual([2, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('Level 2: 3 first-level slots, no higher', () => {
    const slots = getStandardSlots('wizard', 2);
    expect(slots).toEqual([3, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('Level 5: 4/3/2 — first three levels unlocked', () => {
    const slots = getStandardSlots('wizard', 5);
    expect(slots).toEqual([4, 3, 2, 0, 0, 0, 0, 0, 0]);
  });

  it('Level 10: 4/3/3/3/2 — five levels unlocked', () => {
    const slots = getStandardSlots('wizard', 10);
    expect(slots).toEqual([4, 3, 3, 3, 2, 0, 0, 0, 0]);
  });

  it('Level 17: 4/3/3/3/2/1/1/1/1 — all nine levels', () => {
    const slots = getStandardSlots('wizard', 17);
    expect(slots).toEqual([4, 3, 3, 3, 2, 1, 1, 1, 1]);
  });

  it('Level 20: 4/3/3/3/3/2/2/1/1 — max slots', () => {
    const slots = getStandardSlots('wizard', 20);
    expect(slots).toEqual([4, 3, 3, 3, 3, 2, 2, 1, 1]);
  });

  // Verify raw table entries directly
  it('FULL_CASTER_SLOTS table has 20 entries', () => {
    expect(FULL_CASTER_SLOTS).toHaveLength(20);
  });

  it('Raw table L1 matches expected', () => {
    expect([...FULL_CASTER_SLOTS[0]]).toEqual([2, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('Raw table L2 matches expected', () => {
    expect([...FULL_CASTER_SLOTS[1]]).toEqual([3, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('Raw table L5 matches expected', () => {
    expect([...FULL_CASTER_SLOTS[4]]).toEqual([4, 3, 2, 0, 0, 0, 0, 0, 0]);
  });

  it('Raw table L10 matches expected', () => {
    expect([...FULL_CASTER_SLOTS[9]]).toEqual([4, 3, 3, 3, 2, 0, 0, 0, 0]);
  });

  it('Raw table L17 matches expected', () => {
    expect([...FULL_CASTER_SLOTS[16]]).toEqual([4, 3, 3, 3, 2, 1, 1, 1, 1]);
  });

  it('Raw table L20 matches expected', () => {
    expect([...FULL_CASTER_SLOTS[19]]).toEqual([4, 3, 3, 3, 3, 2, 2, 1, 1]);
  });
});

// ─── Half Caster (Paladin / Ranger) ──────────────────────────────────────────

describe('Half Caster Spell Slots (Paladin)', () => {
  it('Level 1: no spell slots for half-casters', () => {
    const slots = getStandardSlots('paladin', 1);
    // Half casters have no slots at L1; padded to 9 zeros
    expect(slots[0]).toBe(0);
    expect(slots.every((s) => s === 0)).toBe(true);
  });

  it('Level 2: first 1st-level slots appear (2 slots)', () => {
    const slots = getStandardSlots('paladin', 2);
    expect(slots[0]).toBe(2);
    expect(slots[1]).toBe(0);
    expect(slots[2]).toBe(0);
  });

  it('Level 5: 4 first-level, 2 second-level', () => {
    const slots = getStandardSlots('paladin', 5);
    expect(slots[0]).toBe(4);
    expect(slots[1]).toBe(2);
    expect(slots[2]).toBe(0);
  });

  it('Level 10: 4/3/2 — three levels', () => {
    const slots = getStandardSlots('paladin', 10);
    expect(slots[0]).toBe(4);
    expect(slots[1]).toBe(3);
    expect(slots[2]).toBe(2);
    expect(slots[3]).toBe(0);
    expect(slots[4]).toBe(0);
  });

  it('Level 17: 4/3/3/3/1', () => {
    const slots = getStandardSlots('paladin', 17);
    expect(slots[0]).toBe(4);
    expect(slots[1]).toBe(3);
    expect(slots[2]).toBe(3);
    expect(slots[3]).toBe(3);
    expect(slots[4]).toBe(1);
    // No 6th+ slots for half-casters
    expect(slots[5]).toBe(0);
  });

  it('Level 20: 4/3/3/3/2 — max half-caster slots', () => {
    const slots = getStandardSlots('paladin', 20);
    expect(slots[0]).toBe(4);
    expect(slots[1]).toBe(3);
    expect(slots[2]).toBe(3);
    expect(slots[3]).toBe(3);
    expect(slots[4]).toBe(2);
    expect(slots[5]).toBe(0);
  });

  // Verify raw table entries directly
  it('HALF_CASTER_SLOTS table has 20 entries', () => {
    expect(HALF_CASTER_SLOTS).toHaveLength(20);
  });

  it('Raw table L1 is all zeros', () => {
    expect([...HALF_CASTER_SLOTS[0]]).toEqual([0, 0, 0, 0, 0]);
  });

  it('Raw table L2 is [2,0,0,0,0]', () => {
    expect([...HALF_CASTER_SLOTS[1]]).toEqual([2, 0, 0, 0, 0]);
  });

  it('Raw table L5 is [4,2,0,0,0]', () => {
    expect([...HALF_CASTER_SLOTS[4]]).toEqual([4, 2, 0, 0, 0]);
  });

  it('Raw table L10 is [4,3,2,0,0]', () => {
    expect([...HALF_CASTER_SLOTS[9]]).toEqual([4, 3, 2, 0, 0]);
  });

  it('Raw table L17 is [4,3,3,3,1]', () => {
    expect([...HALF_CASTER_SLOTS[16]]).toEqual([4, 3, 3, 3, 1]);
  });

  it('Raw table L20 is [4,3,3,3,2]', () => {
    expect([...HALF_CASTER_SLOTS[19]]).toEqual([4, 3, 3, 3, 2]);
  });
});

// ─── One-Third Caster (Eldritch Knight / Arcane Trickster) ───────────────────

describe('One-Third Caster Spell Slots (Eldritch Knight)', () => {
  it('Level 1: no slots', () => {
    const slots = getStandardSlots('fighter', 1, 'eldritchKnight');
    expect(slots.every((s) => s === 0)).toBe(true);
  });

  it('Level 2: no slots', () => {
    const slots = getStandardSlots('fighter', 2, 'eldritchKnight');
    expect(slots.every((s) => s === 0)).toBe(true);
  });

  it('Level 3: first slots appear — 2 first-level', () => {
    const slots = getStandardSlots('fighter', 3, 'eldritchKnight');
    expect(slots[0]).toBe(2);
    expect(slots[1]).toBe(0);
  });

  it('Level 5: 3 first-level slots', () => {
    const slots = getStandardSlots('fighter', 5, 'eldritchKnight');
    expect(slots[0]).toBe(3);
    expect(slots[1]).toBe(0);
  });

  it('Level 10: 4/3 — two spell levels', () => {
    const slots = getStandardSlots('fighter', 10, 'eldritchKnight');
    expect(slots[0]).toBe(4);
    expect(slots[1]).toBe(3);
    expect(slots[2]).toBe(0);
  });

  it('Level 17: 4/3/3 — max for EK before 19', () => {
    const slots = getStandardSlots('fighter', 17, 'eldritchKnight');
    expect(slots[0]).toBe(4);
    expect(slots[1]).toBe(3);
    expect(slots[2]).toBe(3);
    expect(slots[3]).toBe(0);
  });

  it('Level 20: 4/3/3/1 — max EK slots', () => {
    const slots = getStandardSlots('fighter', 20, 'eldritchKnight');
    expect(slots[0]).toBe(4);
    expect(slots[1]).toBe(3);
    expect(slots[2]).toBe(3);
    expect(slots[3]).toBe(1);
    expect(slots[4]).toBe(0);
  });

  it('THIRD_CASTER_SLOTS table has 20 entries', () => {
    expect(THIRD_CASTER_SLOTS).toHaveLength(20);
  });

  it('Raw table L1-2 have all zeros', () => {
    expect([...THIRD_CASTER_SLOTS[0]]).toEqual([0, 0, 0, 0]);
    expect([...THIRD_CASTER_SLOTS[1]]).toEqual([0, 0, 0, 0]);
  });

  it('Raw table L3 first slots [2,0,0,0]', () => {
    expect([...THIRD_CASTER_SLOTS[2]]).toEqual([2, 0, 0, 0]);
  });
});

// ─── Warlock Pact Magic ───────────────────────────────────────────────────────

describe('Warlock Pact Magic Slots', () => {
  it('Level 1: 1 slot, slot level 1', () => {
    const pact = getPactMagicSlots(1);
    expect(pact.slots).toBe(1);
    expect(pact.slotLevel).toBe(1);
  });

  it('Level 2: 2 slots, slot level 1', () => {
    const pact = getPactMagicSlots(2);
    expect(pact.slots).toBe(2);
    expect(pact.slotLevel).toBe(1);
  });

  it('Level 5: 2 slots, slot level 3', () => {
    const pact = getPactMagicSlots(5);
    expect(pact.slots).toBe(2);
    expect(pact.slotLevel).toBe(3);
  });

  it('Level 10: 2 slots, slot level 5', () => {
    const pact = getPactMagicSlots(10);
    expect(pact.slots).toBe(2);
    expect(pact.slotLevel).toBe(5);
  });

  it('Level 11: 3 slots, slot level 5', () => {
    const pact = getPactMagicSlots(11);
    expect(pact.slots).toBe(3);
    expect(pact.slotLevel).toBe(5);
  });

  it('Level 17: 4 slots, slot level 5', () => {
    const pact = getPactMagicSlots(17);
    expect(pact.slots).toBe(4);
    expect(pact.slotLevel).toBe(5);
  });

  it('Level 20: 4 slots, slot level 5', () => {
    const pact = getPactMagicSlots(20);
    expect(pact.slots).toBe(4);
    expect(pact.slotLevel).toBe(5);
  });

  it('PACT_MAGIC_TABLE has 20 entries', () => {
    expect(PACT_MAGIC_TABLE).toHaveLength(20);
  });

  // Verify the exact progression at levels 3–4 (2nd level slots)
  it('Level 3-4: 2 slots, slot level 2', () => {
    const l3 = getPactMagicSlots(3);
    const l4 = getPactMagicSlots(4);
    expect(l3.slots).toBe(2);
    expect(l3.slotLevel).toBe(2);
    expect(l4.slots).toBe(2);
    expect(l4.slotLevel).toBe(2);
  });

  it('Level 7-8: 2 slots, slot level 4', () => {
    const l7 = getPactMagicSlots(7);
    const l8 = getPactMagicSlots(8);
    expect(l7.slots).toBe(2);
    expect(l7.slotLevel).toBe(4);
    expect(l8.slots).toBe(2);
    expect(l8.slotLevel).toBe(4);
  });
});

// ─── Non-caster returns zeros ─────────────────────────────────────────────────

describe('Non-casters return all-zero slots', () => {
  it('Barbarian has no spell slots', () => {
    const slots = getStandardSlots('barbarian', 10);
    expect(slots.every((s) => s === 0)).toBe(true);
  });

  it('Monk has no spell slots', () => {
    const slots = getStandardSlots('monk', 10);
    expect(slots.every((s) => s === 0)).toBe(true);
  });

  it('Base Fighter (no subclass) has no spell slots', () => {
    const slots = getStandardSlots('fighter', 10, null);
    expect(slots.every((s) => s === 0)).toBe(true);
  });

  it('Base Rogue (no subclass) has no spell slots', () => {
    const slots = getStandardSlots('rogue', 10, null);
    expect(slots.every((s) => s === 0)).toBe(true);
  });
});
