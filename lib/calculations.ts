import type {
  AbilityKey,
  AbilityScores,
  SkillKey,
  SkillProficiencies,
  SaveProficiency,
  ClassKey,
  Weapon,
  ActiveConditions,
} from './types';
import { SKILL_MAP } from './data/skills';
import { getArmorById } from './data/armor';
import type { ArmorItem } from './data/armor';
import { RACES } from './data/races';

/**
 * Calculate ability modifier: floor((score - 10) / 2)
 */
export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/**
 * Get proficiency bonus based on level (official 5e table)
 */
export function getProficiencyBonus(level: number): number {
  if (level <= 4) return 2;
  if (level <= 8) return 3;
  if (level <= 12) return 4;
  if (level <= 16) return 5;
  return 6;
}

/**
 * Get skill bonus total
 */
export function getSkillBonus(
  skillKey: SkillKey,
  abilityScores: AbilityScores,
  skillProficiencies: SkillProficiencies,
  level: number
): number {
  const skill = SKILL_MAP[skillKey];
  const abilityMod = getAbilityModifier(abilityScores[skill.ability]);
  const prof = skillProficiencies[skillKey];
  const profBonus = getProficiencyBonus(level);

  if (prof.expertise) {
    return abilityMod + profBonus * 2;
  } else if (prof.proficient) {
    return abilityMod + profBonus;
  }
  return abilityMod;
}

/**
 * Get saving throw bonus
 */
export function getSaveBonus(
  ability: AbilityKey,
  abilityScores: AbilityScores,
  saveProficiencies: SaveProficiency,
  level: number
): number {
  const abilityMod = getAbilityModifier(abilityScores[ability]);
  const profBonus = getProficiencyBonus(level);
  return saveProficiencies[ability] ? abilityMod + profBonus : abilityMod;
}

/**
 * Get passive perception: 10 + perception skill bonus
 */
export function getPassivePerception(
  abilityScores: AbilityScores,
  skillProficiencies: SkillProficiencies,
  level: number
): number {
  return 10 + getSkillBonus('perception', abilityScores, skillProficiencies, level);
}

/**
 * Calculate max HP for level 1
 */
export function getMaxHPLevel1(hitDie: number, conScore: number): number {
  const conMod = getAbilityModifier(conScore);
  return Math.max(1, hitDie + conMod);
}

/**
 * Clamp level to 1-20
 */
export function clampLevel(level: number): number {
  return Math.max(1, Math.min(20, level));
}

/**
 * Clamp ability score to 1-30
 */
export function clampAbilityScore(score: number): number {
  return Math.max(1, Math.min(30, score));
}

/**
 * XP thresholds for each level
 */
export const XP_THRESHOLDS: number[] = [
  0,       // level 1
  300,     // level 2
  900,     // level 3
  2700,    // level 4
  6500,    // level 5
  14000,   // level 6
  23000,   // level 7
  34000,   // level 8
  48000,   // level 9
  64000,   // level 10
  85000,   // level 11
  100000,  // level 12
  120000,  // level 13
  140000,  // level 14
  165000,  // level 15
  195000,  // level 16
  225000,  // level 17
  265000,  // level 18
  305000,  // level 19
  355000,  // level 20
];

/**
 * Get XP progress info
 */
export function getXPProgress(xp: number, level: number): {
  currentLevelXP: number;
  nextLevelXP: number | null;
  percentage: number;
  canLevelUp: boolean;
} {
  const currentLevelXP = XP_THRESHOLDS[level - 1] ?? 0;
  const nextLevelXP = level >= 20 ? null : (XP_THRESHOLDS[level] ?? null);

  if (nextLevelXP === null) {
    return { currentLevelXP, nextLevelXP: null, percentage: 100, canLevelUp: false };
  }

  const progress = xp - currentLevelXP;
  const range = nextLevelXP - currentLevelXP;
  const percentage = Math.min(100, Math.max(0, (progress / range) * 100));
  const canLevelUp = xp >= nextLevelXP;

  return { currentLevelXP, nextLevelXP, percentage, canLevelUp };
}

/**
 * Format modifier for display (+3, -1, +0, etc.)
 */
export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/**
 * Point buy cost table
 */
export const POINT_BUY_COSTS: Record<number, number> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
};

export const POINT_BUY_MAX = 27;
export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

// ─── Sprint 2: Combat Calculations ───────────────────────────────────────────

/**
 * Calculate Armor Class from equipped armor, shield, ability scores, and class
 */
export function calculateAC(
  equippedArmorId: string | null,
  shieldEquipped: boolean,
  abilityScores: AbilityScores,
  classKey: ClassKey
): number {
  const dexMod = getAbilityModifier(abilityScores.dex);
  const conMod = getAbilityModifier(abilityScores.con);
  const wisMod = getAbilityModifier(abilityScores.wis);

  let baseAC: number;

  if (equippedArmorId === null) {
    // Unarmored
    if (classKey === 'barbarian') {
      // Barbarian Unarmored Defense: 10 + DEX + CON
      baseAC = 10 + dexMod + conMod;
    } else if (classKey === 'monk') {
      // Monk Unarmored Defense: 10 + DEX + WIS
      baseAC = 10 + dexMod + wisMod;
    } else {
      baseAC = 10 + dexMod;
    }
  } else {
    const armor: ArmorItem | undefined = getArmorById(equippedArmorId);
    if (!armor) {
      // Fallback: unarmored
      baseAC = 10 + dexMod;
    } else if (armor.type === 'light') {
      baseAC = armor.baseAC + dexMod;
    } else if (armor.type === 'medium') {
      baseAC = armor.baseAC + Math.min(dexMod, 2);
    } else {
      // heavy: fixed base, DEX ignored
      baseAC = armor.baseAC;
    }
  }

  if (shieldEquipped) baseAC += 2;
  return baseAC;
}

/**
 * Determine which ability modifier to use for a weapon attack
 */
export function getWeaponAttackAbilityMod(
  weapon: Weapon,
  abilityScores: AbilityScores
): number {
  const strMod = getAbilityModifier(abilityScores.str);
  const dexMod = getAbilityModifier(abilityScores.dex);

  if (weapon.properties.includes('ranged')) {
    return dexMod;
  }
  if (weapon.properties.includes('finesse')) {
    return Math.max(strMod, dexMod);
  }
  // Default: STR for melee
  return strMod;
}

/**
 * Calculate total attack bonus for a weapon
 */
export function getWeaponAttackBonus(
  weapon: Weapon,
  abilityScores: AbilityScores,
  level: number
): number {
  const abilityMod = getWeaponAttackAbilityMod(weapon, abilityScores);
  const profBonus = getProficiencyBonus(level);
  return abilityMod + (weapon.proficient ? profBonus : 0);
}

/**
 * Parse a damage dice string like "2d6" into count and sides
 */
export function parseDamageDice(damageDice: string): { count: number; sides: number } {
  const match = damageDice.match(/^(\d+)d(\d+)$/i);
  if (!match) return { count: 1, sides: 4 };
  return { count: parseInt(match[1], 10), sides: parseInt(match[2], 10) };
}

/**
 * Roll damage dice and return individual die results plus total
 */
export function rollDamageDice(
  damageDice: string,
  abilityMod: number,
  isCrit: boolean
): { dice: number[]; modifier: number; total: number } {
  const { count, sides } = parseDamageDice(damageDice);
  const effectiveCount = isCrit ? count * 2 : count;
  const dice: number[] = Array.from({ length: effectiveCount }, () =>
    Math.floor(Math.random() * sides) + 1
  );
  const diceTotal = dice.reduce((a, b) => a + b, 0);
  const total = Math.max(1, diceTotal + abilityMod);
  return { dice, modifier: abilityMod, total };
}

/**
 * Get base movement speed for a race key (defaults to 30 if unknown)
 */
export function getRaceSpeed(raceKey: string): number {
  const race = RACES.find((r) => r.key === raceKey);
  return race?.speed ?? 30;
}

/**
 * Get maximum Action Surge uses for Fighter level
 */
export function getActionSurgeMax(level: number): number {
  return level >= 17 ? 2 : 1;
}

/**
 * Get maximum Rage charges for Barbarian level
 */
export function getRageChargesMax(level: number): number {
  if (level >= 20) return 999;
  if (level >= 17) return 6;
  if (level >= 12) return 5;
  if (level >= 6) return 4;
  if (level >= 3) return 3;
  return 2;
}

/**
 * Get maximum Lay on Hands HP pool for Paladin level
 */
export function getLayOnHandsMax(level: number): number {
  return level * 5;
}

/**
 * Get maximum Ki Points for Monk level (available from level 2)
 */
export function getKiPointsMax(level: number): number {
  return level; // equal to level
}

/**
 * Calculate effective movement speed, applying class bonuses and conditions
 */
export function getEffectiveSpeed(
  baseSpeed: number,
  classKey: ClassKey,
  level: number,
  equippedArmorId: string | null,
  conditions: ActiveConditions
): number {
  let speed = baseSpeed;

  // Monk Unarmored Movement: adds bonus ft when no armor equipped, level >= 2
  if (classKey === 'monk' && level >= 2 && equippedArmorId === null) {
    if (level >= 18) speed += 30;
    else if (level >= 14) speed += 25;
    else if (level >= 10) speed += 20;
    else if (level >= 6) speed += 15;
    else speed += 10; // L2-5
  }

  // Barbarian Fast Movement: +10 ft at level >= 5
  if (classKey === 'barbarian' && level >= 5) {
    speed += 10;
  }

  // Apply conditions
  if (conditions.grappled) return 0;
  if (conditions.prone) {
    // Halve speed, rounded down to nearest 5 ft
    return Math.floor(speed / 10) * 5;
  }

  return speed;
}
