// Core ability score keys
export type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type DieType = 6 | 8 | 10 | 12;

export type ClassKey =
  | 'barbarian'
  | 'bard'
  | 'cleric'
  | 'druid'
  | 'fighter'
  | 'monk'
  | 'paladin'
  | 'ranger'
  | 'rogue'
  | 'sorcerer'
  | 'warlock'
  | 'wizard';

export type AbilityScoreMethod = 'standard' | 'pointbuy' | 'manual';

export type Alignment =
  | 'Lawful Good'
  | 'Neutral Good'
  | 'Chaotic Good'
  | 'Lawful Neutral'
  | 'True Neutral'
  | 'Chaotic Neutral'
  | 'Lawful Evil'
  | 'Neutral Evil'
  | 'Chaotic Evil'
  | 'Unaligned';

export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface SkillProficiency {
  proficient: boolean;
  expertise: boolean;
}

export type SkillKey =
  | 'acrobatics'
  | 'animalHandling'
  | 'arcana'
  | 'athletics'
  | 'deception'
  | 'history'
  | 'insight'
  | 'intimidation'
  | 'investigation'
  | 'medicine'
  | 'nature'
  | 'perception'
  | 'performance'
  | 'persuasion'
  | 'religion'
  | 'sleightOfHand'
  | 'stealth'
  | 'survival';

export type SaveProficiency = Record<AbilityKey, boolean>;
export type SkillProficiencies = Record<SkillKey, SkillProficiency>;

export interface HitDie {
  id: string;
  expended: boolean;
}

export interface DeathSaves {
  successes: number; // 0-3
  failures: number; // 0-3
  stable: boolean;
  dead: boolean;
}

// ─── Sprint 2: Combat Types ───────────────────────────────────────────────────

export type ArmorType = 'unarmored' | 'light' | 'medium' | 'heavy';

export type DamageType =
  | 'slashing'
  | 'piercing'
  | 'bludgeoning'
  | 'fire'
  | 'cold'
  | 'lightning'
  | 'necrotic'
  | 'radiant'
  | 'poison'
  | 'acid'
  | 'thunder'
  | 'force'
  | 'psychic';

export type WeaponProperty =
  | 'finesse'
  | 'ranged'
  | 'thrown'
  | 'versatile'
  | 'two-handed'
  | 'light'
  | 'heavy'
  | 'reach'
  | 'loading';

/** A weapon in the character's active arsenal */
export interface Weapon {
  id: string;
  name: string;
  damageDice: string; // e.g. "1d8"
  damageType: DamageType;
  properties: WeaponProperty[];
  range: string; // e.g. "5 ft" or "80/320 ft"
  proficient: boolean;
  isCustom: boolean;
  /** Optional compendium source ID — null for custom weapons */
  sourceId: string | null;
}

/** Class resources tracking — all amounts represent "used" counts */
export interface ClassResources {
  // Fighter (short or long rest)
  secondWindUsed: boolean;
  actionSurgeUsed: number;

  // Barbarian (long rest)
  rageChargesUsed: number;
  recklessAttackActive: boolean;

  // Paladin (long rest)
  layOnHandsUsed: number;

  // Monk (short or long rest)
  kiPointsUsed: number;
}

/** Active conditions on the character */
export interface ActiveConditions {
  prone: boolean;
  grappled: boolean;
}

/** A single dice roll entry in the session log */
export interface AttackRollDetail {
  d20Result: number;
  bonus: number;
  total: number;
  isCrit: boolean;
  isCritMiss: boolean;
}

export interface DamageRollDetail {
  dice: number[];
  modifier: number;
  total: number;
  damageDice: string;
  isCrit: boolean;
}

export interface RollLogEntry {
  id: string;
  timestamp: number;
  weaponName: string;
  attackRoll: AttackRollDetail;
  damageRoll: DamageRollDetail;
  damageType: DamageType;
}

// ─── Sprint 3: Spell Types ────────────────────────────────────────────────────

/** A spell that is currently active on the character */
export interface ActiveSpellEntry {
  /** Unique entry ID (not the spell ID — allows the same spell to be activated twice if needed) */
  id: string;
  spellId: string;
  activatedAt: number; // timestamp for ordering
}

export interface Character {
  // Identity
  name: string;
  class: ClassKey;
  subclass: string | null; // Sprint 3: subclass key
  race: string;
  background: string;
  alignment: Alignment;
  level: number;
  xp: number;
  avatar: string; // emoji or image URL

  // Ability Scores
  abilityScores: AbilityScores;

  // Proficiencies
  saveProficiencies: SaveProficiency;
  skillProficiencies: SkillProficiencies;

  // HP
  currentHP: number;
  maxHP: number;
  tempHP: number;
  hitDice: HitDie[];
  deathSaves: DeathSaves;

  // Sprint 2: Combat
  equippedArmorId: string | null; // null = unarmored
  shieldEquipped: boolean;
  manualACOverride: number | null;
  weapons: Weapon[];
  classResources: ClassResources;
  conditions: ActiveConditions;

  // Sprint 3: Spellcasting
  /** Standard spell slot expended counts: index = slot level - 1, value = count expended */
  spellSlotsExpended: number[]; // length 9
  /** Warlock pact magic slots expended count */
  pactMagicExpended: number;
  /**
   * For Wizard: spells in the spellbook (can exceed prepared cap).
   * For other classes: not actively used (preparedSpellIds serves as the "known" list).
   */
  spellbookIds: string[];
  /**
   * Active prepared/known spells:
   * - Wizard: subset of spellbookIds that are prepared
   * - Cleric/Druid/Paladin/Ranger: currently prepared spells from class list
   * - Bard/Sorcerer/Warlock: "spells known" list (fixed count)
   * - Eldritch Knight / Arcane Trickster: spells known list
   */
  preparedSpellIds: string[];
  /** Spells the character has currently cast and are "active" on them */
  activeSpells: ActiveSpellEntry[];
  /** Wizard Arcane Recovery: once per long rest */
  arcaneRecoveryUsed: boolean;

  // Meta
  schemaVersion: number;
}

export interface WizardState {
  step: number;
  name: string;
  race: string;
  class: ClassKey | '';
  background: string;
  alignment: Alignment;
  abilityMethod: AbilityScoreMethod;
  abilityScores: AbilityScores;
  standardArrayAssignments: Record<AbilityKey, number | null>;
  pointBuyScores: AbilityScores;
  avatar: string;
}
