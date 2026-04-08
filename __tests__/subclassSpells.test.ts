/**
 * Subclass bonus spell completeness tests
 * Verifies that all spell IDs referenced in subclass bonus spell groups
 * exist in the SPELLS database.
 */

import { describe, it, expect } from 'vitest';
import { SPELLS } from '../lib/data/spells';
import { SUBCLASSES } from '../lib/data/subclasses';

const spellIdSet = new Set(SPELLS.map((s) => s.id));

describe('Subclass bonus spells are all present in SPELLS database', () => {
  for (const subclass of SUBCLASSES) {
    if (subclass.bonusSpells.length === 0) continue;

    it(`${subclass.name} — all bonus spell IDs resolve`, () => {
      const missing: string[] = [];
      for (const group of subclass.bonusSpells) {
        for (const id of group.spellIds) {
          if (!spellIdSet.has(id)) {
            missing.push(id);
          }
        }
      }
      expect(missing).toEqual([]);
    });
  }
});

describe('Known subclass spell presence (spot checks)', () => {
  it('magic-weapon exists', () => expect(spellIdSet.has('magic-weapon')).toBe(true));
  it('crusaders-mantle exists', () => expect(spellIdSet.has('crusaders-mantle')).toBe(true));
  it('freedom-of-movement exists', () => expect(spellIdSet.has('freedom-of-movement')).toBe(true));
  it('stoneskin exists', () => expect(spellIdSet.has('stoneskin')).toBe(true));
  it('daylight exists', () => expect(spellIdSet.has('daylight')).toBe(true));
  it('calm-emotions exists', () => expect(spellIdSet.has('calm-emotions')).toBe(true));
  it('phantasmal-force exists', () => expect(spellIdSet.has('phantasmal-force')).toBe(true));
  it('blink exists', () => expect(spellIdSet.has('blink')).toBe(true));
  it('dominate-beast exists', () => expect(spellIdSet.has('dominate-beast')).toBe(true));
  it('dominate-person exists', () => expect(spellIdSet.has('dominate-person')).toBe(true));
  it('seeming exists', () => expect(spellIdSet.has('seeming')).toBe(true));
  it('dissonant-whispers exists', () => expect(spellIdSet.has('dissonant-whispers')).toBe(true));
  it('tashas-hideous-laughter exists', () => expect(spellIdSet.has('tashas-hideous-laughter')).toBe(true));
  it('detect-thoughts exists', () => expect(spellIdSet.has('detect-thoughts')).toBe(true));
  it('clairvoyance exists', () => expect(spellIdSet.has('clairvoyance')).toBe(true));
  it('sending exists', () => expect(spellIdSet.has('sending')).toBe(true));
  it('evards-black-tentacles exists', () => expect(spellIdSet.has('evards-black-tentacles')).toBe(true));
  it('telekinesis exists', () => expect(spellIdSet.has('telekinesis')).toBe(true));
  it('ensnaring-strike exists', () => expect(spellIdSet.has('ensnaring-strike')).toBe(true));
  it('plant-growth exists', () => expect(spellIdSet.has('plant-growth')).toBe(true));
  it('protection-from-energy exists', () => expect(spellIdSet.has('protection-from-energy')).toBe(true));
  it('ice-storm exists', () => expect(spellIdSet.has('ice-storm')).toBe(true));
  it('commune-with-nature exists', () => expect(spellIdSet.has('commune-with-nature')).toBe(true));
  it('tree-stride exists', () => expect(spellIdSet.has('tree-stride')).toBe(true));
  it('bane exists', () => expect(spellIdSet.has('bane')).toBe(true));
  it('dimension-door exists', () => expect(spellIdSet.has('dimension-door')).toBe(true));
  it('scrying exists', () => expect(spellIdSet.has('scrying')).toBe(true));
});
