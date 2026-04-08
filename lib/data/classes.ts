import type { ClassKey, AbilityKey, SkillKey } from '../types';

export interface ClassDefinition {
  key: ClassKey;
  name: string;
  hitDie: number;
  spellcastingAbility: AbilityKey | null;
  saveProficiencies: AbilityKey[];
  skillChoices: { count: number; options: SkillKey[] };
  description: string;
}

export const CLASSES: Record<ClassKey, ClassDefinition> = {
  barbarian: {
    key: 'barbarian',
    name: 'Barbarian',
    hitDie: 12,
    spellcastingAbility: null,
    saveProficiencies: ['str', 'con'],
    skillChoices: {
      count: 2,
      options: ['animalHandling', 'athletics', 'intimidation', 'nature', 'perception', 'survival'],
    },
    description: 'A fierce warrior of primitive background who can enter a battle rage.',
  },
  bard: {
    key: 'bard',
    name: 'Bard',
    hitDie: 8,
    spellcastingAbility: 'cha',
    saveProficiencies: ['dex', 'cha'],
    skillChoices: {
      count: 3,
      options: [
        'acrobatics', 'animalHandling', 'arcana', 'athletics', 'deception',
        'history', 'insight', 'intimidation', 'investigation', 'medicine',
        'nature', 'perception', 'performance', 'persuasion', 'religion',
        'sleightOfHand', 'stealth', 'survival',
      ],
    },
    description: 'An inspiring magician whose power echoes the music of creation.',
  },
  cleric: {
    key: 'cleric',
    name: 'Cleric',
    hitDie: 8,
    spellcastingAbility: 'wis',
    saveProficiencies: ['wis', 'cha'],
    skillChoices: {
      count: 2,
      options: ['history', 'insight', 'medicine', 'persuasion', 'religion'],
    },
    description: 'A priestly champion who wields divine magic in service of a higher power.',
  },
  druid: {
    key: 'druid',
    name: 'Druid',
    hitDie: 8,
    spellcastingAbility: 'wis',
    saveProficiencies: ['int', 'wis'],
    skillChoices: {
      count: 2,
      options: ['arcana', 'animalHandling', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'],
    },
    description: 'A priest of the Old Faith, wielding the powers of nature and adopting animal forms.',
  },
  fighter: {
    key: 'fighter',
    name: 'Fighter',
    hitDie: 10,
    spellcastingAbility: null,
    saveProficiencies: ['str', 'con'],
    skillChoices: {
      count: 2,
      options: ['acrobatics', 'animalHandling', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'],
    },
    description: 'A master of martial combat, skilled with a variety of weapons and armor.',
  },
  monk: {
    key: 'monk',
    name: 'Monk',
    hitDie: 8,
    spellcastingAbility: null,
    saveProficiencies: ['str', 'dex'],
    skillChoices: {
      count: 2,
      options: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'],
    },
    description: 'A master of martial arts, harnessing the power of the body in pursuit of physical and spiritual perfection.',
  },
  paladin: {
    key: 'paladin',
    name: 'Paladin',
    hitDie: 10,
    spellcastingAbility: 'cha',
    saveProficiencies: ['wis', 'cha'],
    skillChoices: {
      count: 2,
      options: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'],
    },
    description: 'A holy warrior bound to a sacred oath.',
  },
  ranger: {
    key: 'ranger',
    name: 'Ranger',
    hitDie: 10,
    spellcastingAbility: 'wis',
    saveProficiencies: ['str', 'dex'],
    skillChoices: {
      count: 3,
      options: ['animalHandling', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'],
    },
    description: 'A warrior who uses martial prowess and nature magic to combat threats.',
  },
  rogue: {
    key: 'rogue',
    name: 'Rogue',
    hitDie: 8,
    spellcastingAbility: null,
    saveProficiencies: ['dex', 'int'],
    skillChoices: {
      count: 4,
      options: [
        'acrobatics', 'athletics', 'deception', 'insight', 'intimidation',
        'investigation', 'perception', 'performance', 'persuasion',
        'sleightOfHand', 'stealth',
      ],
    },
    description: 'A scoundrel who uses stealth and trickery to overcome obstacles and enemies.',
  },
  sorcerer: {
    key: 'sorcerer',
    name: 'Sorcerer',
    hitDie: 6,
    spellcastingAbility: 'cha',
    saveProficiencies: ['con', 'cha'],
    skillChoices: {
      count: 2,
      options: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'],
    },
    description: 'A spellcaster who draws on inherent magic from a gift or bloodline.',
  },
  warlock: {
    key: 'warlock',
    name: 'Warlock',
    hitDie: 8,
    spellcastingAbility: 'cha',
    saveProficiencies: ['wis', 'cha'],
    skillChoices: {
      count: 2,
      options: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'],
    },
    description: 'A wielder of magic that is derived from a bargain with an extraplanar entity.',
  },
  wizard: {
    key: 'wizard',
    name: 'Wizard',
    hitDie: 6,
    spellcastingAbility: 'int',
    saveProficiencies: ['int', 'wis'],
    skillChoices: {
      count: 2,
      options: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'],
    },
    description: 'A scholarly magic-user capable of manipulating the structures of spellcasting.',
  },
};

export type ClassFamily = 'martial' | 'divine' | 'nature' | 'arcane' | 'roguish';

export const CLASS_FAMILY: Record<ClassKey, ClassFamily> = {
  barbarian: 'martial',
  fighter: 'martial',
  monk: 'martial',
  ranger: 'martial',
  cleric: 'divine',
  paladin: 'divine',
  druid: 'nature',
  sorcerer: 'arcane',
  warlock: 'arcane',
  wizard: 'arcane',
  bard: 'roguish',
  rogue: 'roguish',
};

export const CLASS_TINT: Record<ClassFamily, string> = {
  martial: '#8B3A3A',
  divine: '#C9A84C',
  nature: '#3A6B4A',
  arcane: '#5A3A8B',
  roguish: '#2A6B6B',
};

export function getClassTint(classKey: ClassKey | ''): string {
  if (!classKey) return '#3A3528';
  const family = CLASS_FAMILY[classKey];
  return CLASS_TINT[family] ?? '#3A3528';
}
