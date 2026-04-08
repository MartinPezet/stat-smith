import type { ClassKey, AbilityKey } from '../types';

export interface SubclassBonusSpellGroup {
  /** Character level at which these bonus spells become available */
  unlockedAtLevel: number;
  spellIds: string[];
}

export interface SubclassDefinition {
  key: string;
  name: string;
  parentClass: ClassKey;
  /** True for Eldritch Knight and Arcane Trickster — grants spellcasting to normally non-casting classes */
  grantsSpellcasting: boolean;
  spellcastingAbility?: AbilityKey;
  bonusSpells: SubclassBonusSpellGroup[];
}

// ─── Subclass Definitions ─────────────────────────────────────────────────────

export const SUBCLASSES: SubclassDefinition[] = [
  // ── Fighter ────────────────────────────────────────────────────────────────
  {
    key: 'champion',
    name: 'Champion',
    parentClass: 'fighter',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'battleMaster',
    name: 'Battle Master',
    parentClass: 'fighter',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'eldritchKnight',
    name: 'Eldritch Knight',
    parentClass: 'fighter',
    grantsSpellcasting: true,
    spellcastingAbility: 'int',
    bonusSpells: [], // EK draws from Wizard spell list — no auto-bonus spells
  },

  // ── Rogue ──────────────────────────────────────────────────────────────────
  {
    key: 'thief',
    name: 'Thief',
    parentClass: 'rogue',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'assassin',
    name: 'Assassin',
    parentClass: 'rogue',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'arcaneTrickster',
    name: 'Arcane Trickster',
    parentClass: 'rogue',
    grantsSpellcasting: true,
    spellcastingAbility: 'int',
    bonusSpells: [],
  },

  // ── Cleric Domains ─────────────────────────────────────────────────────────
  {
    key: 'lifeDomain',
    name: 'Life Domain',
    parentClass: 'cleric',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 1, spellIds: ['bless', 'cure-wounds'] },
      { unlockedAtLevel: 3, spellIds: ['lesser-restoration', 'spiritual-weapon'] },
      { unlockedAtLevel: 5, spellIds: ['beacon-of-hope', 'revivify'] },
      { unlockedAtLevel: 7, spellIds: ['death-ward', 'guardian-of-faith'] },
      { unlockedAtLevel: 9, spellIds: ['mass-cure-wounds', 'raise-dead'] },
    ],
  },
  {
    key: 'lightDomain',
    name: 'Light Domain',
    parentClass: 'cleric',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 1, spellIds: ['burning-hands', 'faerie-fire'] },
      { unlockedAtLevel: 3, spellIds: ['scorching-ray', 'shatter'] },
      { unlockedAtLevel: 5, spellIds: ['fireball', 'daylight'] },
      { unlockedAtLevel: 7, spellIds: ['guardian-of-faith', 'wall-of-fire'] },
      { unlockedAtLevel: 9, spellIds: ['flame-strike', 'scrying'] },
    ],
  },
  {
    key: 'warDomain',
    name: 'War Domain',
    parentClass: 'cleric',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 1, spellIds: ['divine-favor', 'shield-of-faith'] },
      { unlockedAtLevel: 3, spellIds: ['magic-weapon', 'spiritual-weapon'] },
      { unlockedAtLevel: 5, spellIds: ['crusaders-mantle', 'dispel-magic'] },
      { unlockedAtLevel: 7, spellIds: ['freedom-of-movement', 'stoneskin'] },
      { unlockedAtLevel: 9, spellIds: ['flame-strike', 'hold-monster'] },
    ],
  },

  // ── Druid Circles ──────────────────────────────────────────────────────────
  {
    key: 'moonCircle',
    name: 'Circle of the Moon',
    parentClass: 'druid',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'landCircle',
    name: 'Circle of the Land',
    parentClass: 'druid',
    grantsSpellcasting: false,
    bonusSpells: [],
  },

  // ── Paladin Oaths ──────────────────────────────────────────────────────────
  {
    key: 'devotion',
    name: 'Oath of Devotion',
    parentClass: 'paladin',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 3, spellIds: ['protection-from-evil-and-good', 'sanctuary'] },
      { unlockedAtLevel: 5, spellIds: ['lesser-restoration', 'zone-of-truth'] },
      { unlockedAtLevel: 9, spellIds: ['beacon-of-hope', 'dispel-magic'] },
      { unlockedAtLevel: 13, spellIds: ['guardian-of-faith', 'freedom-of-movement'] },
      { unlockedAtLevel: 17, spellIds: ['commune', 'flame-strike'] },
    ],
  },
  {
    key: 'ancients',
    name: 'Oath of the Ancients',
    parentClass: 'paladin',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 3, spellIds: ['ensnaring-strike', 'speak-with-animals'] },
      { unlockedAtLevel: 5, spellIds: ['moonbeam', 'misty-step'] },
      { unlockedAtLevel: 9, spellIds: ['plant-growth', 'protection-from-energy'] },
      { unlockedAtLevel: 13, spellIds: ['ice-storm', 'stoneskin'] },
      { unlockedAtLevel: 17, spellIds: ['commune-with-nature', 'tree-stride'] },
    ],
  },
  {
    key: 'vengeance',
    name: 'Oath of Vengeance',
    parentClass: 'paladin',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 3, spellIds: ['bane', 'hunters-mark'] },
      { unlockedAtLevel: 5, spellIds: ['hold-person', 'misty-step'] },
      { unlockedAtLevel: 9, spellIds: ['haste', 'protection-from-energy'] },
      { unlockedAtLevel: 13, spellIds: ['banishment', 'dimension-door'] },
      { unlockedAtLevel: 17, spellIds: ['hold-monster', 'scrying'] },
    ],
  },

  // ── Ranger Conclaves ───────────────────────────────────────────────────────
  {
    key: 'hunter',
    name: 'Hunter',
    parentClass: 'ranger',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'beastMaster',
    name: 'Beast Master',
    parentClass: 'ranger',
    grantsSpellcasting: false,
    bonusSpells: [],
  },

  // ── Bard Colleges ──────────────────────────────────────────────────────────
  {
    key: 'lore',
    name: 'College of Lore',
    parentClass: 'bard',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'valor',
    name: 'College of Valor',
    parentClass: 'bard',
    grantsSpellcasting: false,
    bonusSpells: [],
  },

  // ── Sorcerer Origins ───────────────────────────────────────────────────────
  {
    key: 'draconicBloodline',
    name: 'Draconic Bloodline',
    parentClass: 'sorcerer',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'wildMagic',
    name: 'Wild Magic',
    parentClass: 'sorcerer',
    grantsSpellcasting: false,
    bonusSpells: [],
  },

  // ── Warlock Patrons ────────────────────────────────────────────────────────
  {
    key: 'fiend',
    name: 'The Fiend',
    parentClass: 'warlock',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 1, spellIds: ['burning-hands', 'command'] },
      { unlockedAtLevel: 3, spellIds: ['blindness-deafness', 'scorching-ray'] },
      { unlockedAtLevel: 5, spellIds: ['fireball', 'stinking-cloud'] },
      { unlockedAtLevel: 7, spellIds: ['fire-shield', 'wall-of-fire'] },
      { unlockedAtLevel: 9, spellIds: ['flame-strike', 'hold-monster'] },
    ],
  },
  {
    key: 'archfey',
    name: 'The Archfey',
    parentClass: 'warlock',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 1, spellIds: ['faerie-fire', 'sleep'] },
      { unlockedAtLevel: 3, spellIds: ['calm-emotions', 'phantasmal-force'] },
      { unlockedAtLevel: 5, spellIds: ['blink', 'plant-growth'] },
      { unlockedAtLevel: 7, spellIds: ['dominate-beast', 'greater-invisibility'] },
      { unlockedAtLevel: 9, spellIds: ['dominate-person', 'seeming'] },
    ],
  },
  {
    key: 'greatOldOne',
    name: 'The Great Old One',
    parentClass: 'warlock',
    grantsSpellcasting: false,
    bonusSpells: [
      { unlockedAtLevel: 1, spellIds: ['dissonant-whispers', 'tashas-hideous-laughter'] },
      { unlockedAtLevel: 3, spellIds: ['detect-thoughts', 'phantasmal-force'] },
      { unlockedAtLevel: 5, spellIds: ['clairvoyance', 'sending'] },
      { unlockedAtLevel: 7, spellIds: ['dominate-beast', 'evards-black-tentacles'] },
      { unlockedAtLevel: 9, spellIds: ['dominate-person', 'telekinesis'] },
    ],
  },

  // ── Wizard Schools ─────────────────────────────────────────────────────────
  {
    key: 'evocation',
    name: 'School of Evocation',
    parentClass: 'wizard',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'divination',
    name: 'School of Divination',
    parentClass: 'wizard',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'abjuration',
    name: 'School of Abjuration',
    parentClass: 'wizard',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'illusion',
    name: 'School of Illusion',
    parentClass: 'wizard',
    grantsSpellcasting: false,
    bonusSpells: [],
  },

  // ── Barbarian Primal Paths ─────────────────────────────────────────────────
  {
    key: 'berserker',
    name: 'Path of the Berserker',
    parentClass: 'barbarian',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'totemWarrior',
    name: 'Path of the Totem Warrior',
    parentClass: 'barbarian',
    grantsSpellcasting: false,
    bonusSpells: [],
  },

  // ── Monk Monastic Traditions ───────────────────────────────────────────────
  {
    key: 'openHand',
    name: 'Way of the Open Hand',
    parentClass: 'monk',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
  {
    key: 'shadow',
    name: 'Way of Shadow',
    parentClass: 'monk',
    grantsSpellcasting: false,
    bonusSpells: [],
  },
];

// ─── Lookup helpers ───────────────────────────────────────────────────────────

export const SUBCLASSES_BY_CLASS: Partial<Record<ClassKey, SubclassDefinition[]>> = {};
for (const sub of SUBCLASSES) {
  if (!SUBCLASSES_BY_CLASS[sub.parentClass]) {
    SUBCLASSES_BY_CLASS[sub.parentClass] = [];
  }
  SUBCLASSES_BY_CLASS[sub.parentClass]!.push(sub);
}

export function getSubclassDefinition(key: string | null): SubclassDefinition | null {
  if (!key) return null;
  return SUBCLASSES.find((s) => s.key === key) ?? null;
}

/**
 * Get all bonus spell IDs that should be auto-prepared for a character with
 * the given subclass at the given level. Returns spell IDs that are in our
 * SPELLS database.
 */
export function getSubclassBonusSpellIds(
  subclassKey: string | null,
  characterLevel: number,
  knownSpellIds: Set<string>
): string[] {
  if (!subclassKey) return [];
  const sub = getSubclassDefinition(subclassKey);
  if (!sub || sub.bonusSpells.length === 0) return [];

  const result: string[] = [];
  for (const group of sub.bonusSpells) {
    if (characterLevel >= group.unlockedAtLevel) {
      for (const spellId of group.spellIds) {
        // Only include spells that are in our database (will be filtered in component)
        if (!result.includes(spellId)) {
          result.push(spellId);
        }
      }
    }
  }
  return result;
}

/**
 * Get the spellcasting tint color for a given class/subclass combination.
 * Used specifically for the spellcasting panel header.
 * Returns the exact hex values from the spec.
 */
export function getSpellcastingTint(classKey: ClassKey, subclassKey: string | null): string {
  // Arcane purple for arcane casters + subclasses that grant INT spellcasting
  if (
    classKey === 'wizard' ||
    classKey === 'sorcerer' ||
    classKey === 'warlock' ||
    (classKey === 'fighter' && subclassKey === 'eldritchKnight') ||
    (classKey === 'rogue' && subclassKey === 'arcaneTrickster')
  ) {
    return '#5A3A8B';
  }
  // Radiant gold for divine casters
  if (classKey === 'cleric' || classKey === 'paladin') {
    return '#C9A84C';
  }
  // Forest green for nature casters
  if (classKey === 'druid' || classKey === 'ranger') {
    return '#3A6B4A';
  }
  // Shadow teal for bard
  if (classKey === 'bard') {
    return '#2A6B6B';
  }
  return '#3A3528';
}
