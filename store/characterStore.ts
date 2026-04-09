'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Character,
  AbilityKey,
  SkillKey,
  ClassKey,
  Alignment,
  AbilityScores,
  SaveProficiency,
  SkillProficiencies,
  HitDie,
  Weapon,
  ClassResources,
  ActiveConditions,
  RollLogEntry,
  ActiveSpellEntry,
} from '@/lib/types';

import { CLASSES } from '@/lib/data/classes';
import { BACKGROUNDS } from '@/lib/data/backgrounds';
import { SKILLS } from '@/lib/data/skills';
import { SPELLS } from '@/lib/data/spells';
import {
  getAbilityModifier,
  getMaxHPLevel1,
  clampLevel,
  clampAbilityScore,
  getProficiencyBonus,
  getRageChargesMax,
  getActionSurgeMax,
  getLayOnHandsMax,
  getKiPointsMax,
} from '@/lib/calculations';
import {
  getStandardSlots,
  getPactMagicSlots,
  getSpellcastingType,
} from '@/lib/data/spellSlots';

// ─── Schema versioning ────────────────────────────────────────────────────────
const SCHEMA_VERSION = 3;
const STORAGE_KEY = 'dnd-character-v3';

// ─── Default constructors ─────────────────────────────────────────────────────

function createDefaultSaveProficiencies(): SaveProficiency {
  return { str: false, dex: false, con: false, int: false, wis: false, cha: false };
}

function createDefaultSkillProficiencies(): SkillProficiencies {
  return Object.fromEntries(
    SKILLS.map((s) => [s.key, { proficient: false, expertise: false }])
  ) as SkillProficiencies;
}

function createDefaultClassResources(): ClassResources {
  return {
    secondWindUsed: false,
    actionSurgeUsed: 0,
    rageChargesUsed: 0,
    recklessAttackActive: false,
    layOnHandsUsed: 0,
    kiPointsUsed: 0,
  };
}

function createDefaultConditions(): ActiveConditions {
  return { prone: false, grappled: false };
}

function createDefaultSpellState() {
  return {
    spellSlotsExpended: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    pactMagicExpended: 0,
    spellbookIds: [] as string[],
    preparedSpellIds: [] as string[],
    activeSpells: [] as ActiveSpellEntry[],
    arcaneRecoveryUsed: false,
  };
}

function createHitDicePool(_classKey: ClassKey, level: number): HitDie[] {
  return Array.from({ length: level }, (_, i) => ({
    id: `hd-${i}`,
    expended: false,
  }));
}

/**
 * Clamp spellSlotsExpended to not exceed available slots at the given level.
 */
function clampSpellSlotsExpended(
  spellSlotsExpended: number[],
  classKey: ClassKey,
  level: number,
  subclassKey: string | null
): number[] {
  const availableSlots = getStandardSlots(classKey, level, subclassKey);
  return spellSlotsExpended.map((expended, i) =>
    Math.min(expended, availableSlots[i] ?? 0)
  );
}

function buildCharacterFromWizard(params: {
  name: string;
  race: string;
  classKey: ClassKey;
  background: string;
  alignment: Alignment;
  abilityScores: AbilityScores;
  avatar: string;
  classSkillSelections: SkillKey[];
}): Character {
  const { name, race, classKey, background, alignment, abilityScores, avatar, classSkillSelections } = params;
  const classDef = CLASSES[classKey];
  const backgroundDef = BACKGROUNDS.find((b) => b.key === background);
  const level = 1;

  const saveProficiencies = createDefaultSaveProficiencies();
  for (const ability of classDef.saveProficiencies) {
    saveProficiencies[ability] = true;
  }

  const skillProficiencies = createDefaultSkillProficiencies();
  // Apply background skill proficiencies
  if (backgroundDef) {
    for (const skillKey of backgroundDef.skillProficiencies) {
      skillProficiencies[skillKey].proficient = true;
    }
  }
  // Apply class skill selections (only valid options for this class)
  for (const skillKey of classSkillSelections) {
    if (classDef.skillChoices.options.includes(skillKey)) {
      skillProficiencies[skillKey].proficient = true;
    }
  }

  const maxHP = getMaxHPLevel1(classDef.hitDie, abilityScores.con);
  const hitDice = createHitDicePool(classKey, level);

  return {
    name,
    class: classKey,
    subclass: null,
    race,
    background,
    alignment,
    level,
    xp: 0,
    avatar,
    abilityScores,
    saveProficiencies,
    skillProficiencies,
    currentHP: maxHP,
    maxHP,
    tempHP: 0,
    hitDice,
    deathSaves: { successes: 0, failures: 0, stable: false, dead: false },
    // Sprint 2 defaults
    equippedArmorId: null,
    shieldEquipped: false,
    manualACOverride: null,
    weapons: [],
    classResources: createDefaultClassResources(),
    conditions: createDefaultConditions(),
    // Sprint 3 defaults
    ...createDefaultSpellState(),
    schemaVersion: SCHEMA_VERSION,
  };
}

// ─── Store interface ──────────────────────────────────────────────────────────

export interface CharacterStore {
  character: Character | null;
  showWizard: boolean;
  storageWarning: string | null;
  /** Session roll log — not persisted */
  sessionRollLog: RollLogEntry[];
  /** Pending concentration switch — new spell waiting for confirmation */
  pendingConcentrationSpell: string | null;

  // Wizard actions
  completeWizard: (params: {
    name: string;
    race: string;
    classKey: ClassKey;
    background: string;
    alignment: Alignment;
    abilityScores: AbilityScores;
    avatar: string;
    classSkillSelections: SkillKey[];
  }) => void;
  resetCharacter: () => void;

  // Identity actions
  setName: (name: string) => void;
  setLevel: (level: number) => void;
  setXP: (xp: number) => void;
  setAlignment: (alignment: Alignment) => void;
  setAvatar: (avatar: string) => void;
  setClass: (classKey: ClassKey) => void;
  setRace: (race: string) => void;
  setBackground: (background: string) => void;

  // Sprint 3: Subclass action
  setSubclass: (subclassKey: string | null) => void;

  // Ability score actions
  setAbilityScore: (ability: AbilityKey, score: number) => void;

  // Proficiency actions
  toggleSaveProficiency: (ability: AbilityKey) => void;
  toggleSkillProficiency: (skill: SkillKey) => void;
  toggleExpertise: (skill: SkillKey) => void;

  // Level Up action
  /** Level the character up by 1, rolling a hit die for HP gain */
  levelUp: () => void;

  // HP actions
  dealDamage: (amount: number) => void;
  heal: (amount: number) => void;
  setTempHP: (amount: number) => void;
  rollDeathSave: (roll: number) => void;
  resetDeathSaves: () => void;

  // Hit dice actions
  rollHitDie: (dieId: string) => void;

  // Sprint 2: AC actions
  setEquippedArmorId: (armorId: string | null) => void;
  setShieldEquipped: (equipped: boolean) => void;
  setManualACOverride: (value: number | null) => void;

  // Sprint 2: Weapon actions
  addWeapon: (weapon: Omit<Weapon, 'id'>) => void;
  removeWeapon: (weaponId: string) => void;
  toggleWeaponProficiency: (weaponId: string) => void;

  // Sprint 2: Class resource actions
  useSecondWind: () => void;
  restoreSecondWind: () => void;
  useActionSurge: () => void;
  restoreActionSurge: () => void;
  useRage: () => void;
  restoreRage: (count?: number) => void;
  toggleRecklessAttack: () => void;
  spendLayOnHands: (amount: number) => void;
  restoreLayOnHands: (amount: number) => void;
  spendKiPoints: (amount: number) => void;
  restoreKiPoints: (amount: number) => void;

  // Sprint 2: Condition actions
  toggleCondition: (condition: keyof ActiveConditions) => void;

  // Sprint 2: Rest actions
  performShortRest: (numDice: number) => void;
  performLongRest: () => void;

  // Sprint 2: Roll log actions
  addToRollLog: (entry: RollLogEntry) => void;
  clearRollLog: () => void;

  // Sprint 3: Spell slot actions
  toggleSpellSlot: (levelIndex: number, pipIndex: number) => void;
  togglePactMagicSlot: (pipIndex: number) => void;

  // Sprint 3: Spellbook/prepared spell actions
  addToSpellbook: (spellId: string) => void;
  removeFromSpellbook: (spellId: string) => void;
  addPreparedSpell: (spellId: string) => void;
  removePreparedSpell: (spellId: string) => void;

  // Sprint 3: Active spell actions
  activateSpell: (spellId: string) => void;
  deactivateSpell: (entryId: string) => void;
  /** Initiate a concentration conflict: show the modal for switching concentration */
  startConcentrationConflict: (newSpellId: string) => void;
  /** Called when user confirms dropping concentration on the current spell to activate a new one */
  confirmConcentrationSwitch: () => void;
  /** Cancel a pending concentration switch */
  cancelConcentrationSwitch: () => void;

  // Sprint 3: Arcane Recovery
  useArcaneRecovery: (recoverySlotsPerLevel: number[]) => void;

  // Misc
  dismissStorageWarning: () => void;
}

// ─── Store implementation ─────────────────────────────────────────────────────

export const useCharacterStore = create<CharacterStore>()(
  persist(
    immer((set, get) => ({
      character: null,
      showWizard: true,
      storageWarning: null,
      sessionRollLog: [],
      pendingConcentrationSpell: null,

      // ── Wizard ────────────────────────────────────────────────────────────
      completeWizard: (params) => {
        set((state) => {
          state.character = buildCharacterFromWizard(params);
          state.showWizard = false;
        });
      },

      resetCharacter: () => {
        set((state) => {
          state.character = null;
          state.showWizard = true;
          state.sessionRollLog = [];
          state.pendingConcentrationSpell = null;
        });
      },

      // ── Identity ──────────────────────────────────────────────────────────
      setName: (name) => {
        set((state) => { if (state.character) state.character.name = name; });
      },

      setLevel: (level) => {
        set((state) => {
          if (!state.character) return;
          const clamped = clampLevel(level);
          const oldLevel = state.character.level;
          state.character.level = clamped;

          // Recalculate max HP at level 1
          if (clamped === 1) {
            const classDef = CLASSES[state.character.class];
            state.character.maxHP = getMaxHPLevel1(classDef.hitDie, state.character.abilityScores.con);
            state.character.currentHP = Math.min(state.character.currentHP, state.character.maxHP);
          }

          // Adjust hit dice pool
          const currentLen = state.character.hitDice.length;
          if (clamped > currentLen) {
            for (let i = currentLen; i < clamped; i++) {
              state.character.hitDice.push({ id: `hd-${i}`, expended: false });
            }
          } else if (clamped < currentLen) {
            state.character.hitDice = state.character.hitDice.slice(0, clamped);
          }

          // Reset resources that become unavailable when level decreases
          if (clamped < oldLevel) {
            const cls = state.character.class;
            if (cls === 'fighter' && clamped < 2) {
              state.character.classResources.actionSurgeUsed = 0;
            }
            if (cls === 'barbarian' && clamped < 2) {
              state.character.classResources.recklessAttackActive = false;
            }
            if (cls === 'monk' && clamped < 2) {
              state.character.classResources.kiPointsUsed = 0;
            }
            if (cls === 'paladin') {
              const newMax = getLayOnHandsMax(clamped);
              if (state.character.classResources.layOnHandsUsed > newMax) {
                state.character.classResources.layOnHandsUsed = newMax;
              }
            }
            if (cls === 'monk') {
              const newMax = getKiPointsMax(clamped);
              if (state.character.classResources.kiPointsUsed > newMax) {
                state.character.classResources.kiPointsUsed = newMax;
              }
            }
          }

          // Sprint 3: Clamp spell slots expended to new available slot counts
          state.character.spellSlotsExpended = clampSpellSlotsExpended(
            state.character.spellSlotsExpended,
            state.character.class,
            clamped,
            state.character.subclass
          );
          // Clamp pact magic expended
          const pactInfo = getPactMagicSlots(clamped);
          if (state.character.pactMagicExpended > pactInfo.slots) {
            state.character.pactMagicExpended = pactInfo.slots;
          }
        });
      },

      setXP: (xp) => {
        set((state) => { if (state.character) state.character.xp = Math.max(0, xp); });
      },

      // ── Level Up ──────────────────────────────────────────────────────────
      levelUp: () => {
        set((state) => {
          if (!state.character) return;
          const current = state.character.level;
          if (current >= 20) return;

          const newLevel = current + 1;
          state.character.level = newLevel;

          // Roll a hit die for HP gain: 1dHitDie + CON mod, minimum 1
          const classDef = CLASSES[state.character.class];
          const conMod = getAbilityModifier(state.character.abilityScores.con);
          const roll = Math.floor(Math.random() * classDef.hitDie) + 1;
          const hpGain = Math.max(1, roll + conMod);
          state.character.maxHP += hpGain;
          state.character.currentHP += hpGain;

          // Add a new hit die to the pool
          state.character.hitDice.push({ id: `hd-${current}`, expended: false });

          // Clamp spell slots to new level
          state.character.spellSlotsExpended = clampSpellSlotsExpended(
            state.character.spellSlotsExpended,
            state.character.class,
            newLevel,
            state.character.subclass
          );
        });
      },

      setAlignment: (alignment) => {
        set((state) => { if (state.character) state.character.alignment = alignment; });
      },

      setAvatar: (avatar) => {
        set((state) => { if (state.character) state.character.avatar = avatar; });
      },

      setClass: (classKey) => {
        set((state) => {
          if (!state.character) return;
          state.character.class = classKey;
          state.character.subclass = null; // reset subclass when class changes
          const classDef = CLASSES[classKey];
          // Reset save proficiencies to new class
          state.character.saveProficiencies = createDefaultSaveProficiencies();
          for (const ability of classDef.saveProficiencies) {
            state.character.saveProficiencies[ability] = true;
          }
          // Recalculate max HP
          state.character.maxHP = getMaxHPLevel1(classDef.hitDie, state.character.abilityScores.con);
          state.character.currentHP = Math.min(state.character.currentHP, state.character.maxHP);
          // Reset all class resources
          state.character.classResources = createDefaultClassResources();
          // Reset conditions
          state.character.conditions = createDefaultConditions();
          // Sprint 3: Reset all spell state when changing class
          const spellDefaults = createDefaultSpellState();
          state.character.spellSlotsExpended = spellDefaults.spellSlotsExpended;
          state.character.pactMagicExpended = spellDefaults.pactMagicExpended;
          state.character.spellbookIds = spellDefaults.spellbookIds;
          state.character.preparedSpellIds = spellDefaults.preparedSpellIds;
          state.character.activeSpells = spellDefaults.activeSpells;
          state.character.arcaneRecoveryUsed = spellDefaults.arcaneRecoveryUsed;
        });
      },

      setRace: (race) => {
        set((state) => { if (state.character) state.character.race = race; });
      },

      setBackground: (background) => {
        set((state) => { if (state.character) state.character.background = background; });
      },

      // ── Sprint 3: Subclass ────────────────────────────────────────────────
      setSubclass: (subclassKey) => {
        set((state) => {
          if (!state.character) return;
          const oldSubclass = state.character.subclass;
          state.character.subclass = subclassKey;

          // If switching subclass, reset spell slots (the spellcasting type may change)
          const oldType = getSpellcastingType(state.character.class, oldSubclass);
          const newType = getSpellcastingType(state.character.class, subclassKey);
          if (oldType !== newType) {
            // Spellcasting type changed — reset slots
            state.character.spellSlotsExpended = [0, 0, 0, 0, 0, 0, 0, 0, 0];
            state.character.pactMagicExpended = 0;
            state.character.spellbookIds = [];
            state.character.preparedSpellIds = [];
            state.character.activeSpells = [];
            state.character.arcaneRecoveryUsed = false;
          } else {
            // Just clamp expended to new available
            state.character.spellSlotsExpended = clampSpellSlotsExpended(
              state.character.spellSlotsExpended,
              state.character.class,
              state.character.level,
              subclassKey
            );
          }
        });
      },

      // ── Ability Scores ────────────────────────────────────────────────────
      setAbilityScore: (ability, score) => {
        set((state) => {
          if (!state.character) return;
          const clamped = clampAbilityScore(score);
          state.character.abilityScores[ability] = clamped;

          if (ability === 'con') {
            const classDef = CLASSES[state.character.class];
            const newMaxHP = getMaxHPLevel1(classDef.hitDie, clamped);
            state.character.maxHP = newMaxHP;
            state.character.currentHP = Math.min(state.character.currentHP, newMaxHP);
          }
        });
      },

      // ── Proficiencies ─────────────────────────────────────────────────────
      toggleSaveProficiency: (ability) => {
        set((state) => {
          if (!state.character) return;
          state.character.saveProficiencies[ability] = !state.character.saveProficiencies[ability];
        });
      },

      toggleSkillProficiency: (skill) => {
        set((state) => {
          if (!state.character) return;
          const current = state.character.skillProficiencies[skill];
          if (current.proficient) {
            state.character.skillProficiencies[skill] = { proficient: false, expertise: false };
          } else {
            state.character.skillProficiencies[skill] = { proficient: true, expertise: false };
          }
        });
      },

      toggleExpertise: (skill) => {
        set((state) => {
          if (!state.character) return;
          const current = state.character.skillProficiencies[skill];
          if (!current.proficient) return;
          state.character.skillProficiencies[skill].expertise = !current.expertise;
        });
      },

      // ── HP ────────────────────────────────────────────────────────────────
      dealDamage: (amount) => {
        set((state) => {
          if (!state.character) return;
          let remaining = Math.max(0, amount);
          if (state.character.tempHP > 0) {
            const tempReduction = Math.min(state.character.tempHP, remaining);
            state.character.tempHP -= tempReduction;
            remaining -= tempReduction;
          }
          state.character.currentHP = Math.max(0, state.character.currentHP - remaining);
          if (state.character.currentHP === 0) {
            state.character.deathSaves = { successes: 0, failures: 0, stable: false, dead: false };
          }
        });
      },

      heal: (amount) => {
        set((state) => {
          if (!state.character) return;
          state.character.currentHP = Math.min(
            state.character.maxHP,
            state.character.currentHP + Math.max(0, amount)
          );
          if (state.character.currentHP > 0) {
            state.character.deathSaves = { successes: 0, failures: 0, stable: false, dead: false };
          }
        });
      },

      setTempHP: (amount) => {
        set((state) => {
          if (!state.character) return;
          if (amount > state.character.tempHP) {
            state.character.tempHP = amount;
          }
        });
      },

      rollDeathSave: (roll) => {
        set((state) => {
          if (!state.character || state.character.currentHP !== 0) return;
          const saves = state.character.deathSaves;
          if (saves.stable || saves.dead) return;

          if (roll === 20) {
            state.character.currentHP = 1;
            state.character.deathSaves = { successes: 0, failures: 0, stable: false, dead: false };
          } else if (roll === 1) {
            saves.failures = Math.min(3, saves.failures + 2);
            if (saves.failures >= 3) saves.dead = true;
          } else if (roll >= 10) {
            saves.successes = Math.min(3, saves.successes + 1);
            if (saves.successes >= 3) saves.stable = true;
          } else {
            saves.failures = Math.min(3, saves.failures + 1);
            if (saves.failures >= 3) saves.dead = true;
          }
        });
      },

      resetDeathSaves: () => {
        set((state) => {
          if (!state.character) return;
          state.character.deathSaves = { successes: 0, failures: 0, stable: false, dead: false };
        });
      },

      // ── Hit Dice ──────────────────────────────────────────────────────────
      rollHitDie: (dieId) => {
        set((state) => {
          if (!state.character) return;
          const dieIndex = state.character.hitDice.findIndex((d) => d.id === dieId);
          if (dieIndex === -1) return;
          const die = state.character.hitDice[dieIndex];
          if (die.expended) return;

          const classDef = CLASSES[state.character.class];
          const roll = Math.floor(Math.random() * classDef.hitDie) + 1;
          const conMod = getAbilityModifier(state.character.abilityScores.con);
          const gain = Math.max(1, roll + conMod);

          state.character.currentHP = Math.min(state.character.maxHP, state.character.currentHP + gain);
          state.character.hitDice[dieIndex].expended = true;
        });
      },

      // ── Sprint 2: AC ──────────────────────────────────────────────────────
      setEquippedArmorId: (armorId) => {
        set((state) => {
          if (state.character) state.character.equippedArmorId = armorId;
        });
      },

      setShieldEquipped: (equipped) => {
        set((state) => {
          if (state.character) state.character.shieldEquipped = equipped;
        });
      },

      setManualACOverride: (value) => {
        set((state) => {
          if (state.character) state.character.manualACOverride = value;
        });
      },

      // ── Sprint 2: Weapons ─────────────────────────────────────────────────
      addWeapon: (weapon) => {
        set((state) => {
          if (!state.character) return;
          const id = `weapon-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          state.character.weapons.push({ ...weapon, id });
        });
      },

      removeWeapon: (weaponId) => {
        set((state) => {
          if (!state.character) return;
          state.character.weapons = state.character.weapons.filter((w) => w.id !== weaponId);
        });
      },

      toggleWeaponProficiency: (weaponId) => {
        set((state) => {
          if (!state.character) return;
          const weapon = state.character.weapons.find((w) => w.id === weaponId);
          if (weapon) weapon.proficient = !weapon.proficient;
        });
      },

      // ── Sprint 2: Class Resources ─────────────────────────────────────────
      useSecondWind: () => {
        set((state) => {
          if (!state.character || state.character.class !== 'fighter') return;
          if (state.character.classResources.secondWindUsed) return;
          state.character.classResources.secondWindUsed = true;
        });
      },

      restoreSecondWind: () => {
        set((state) => {
          if (!state.character) return;
          state.character.classResources.secondWindUsed = false;
        });
      },

      useActionSurge: () => {
        set((state) => {
          if (!state.character || state.character.class !== 'fighter') return;
          const max = getActionSurgeMax(state.character.level);
          const current = state.character.classResources.actionSurgeUsed;
          if (current >= max) return;
          state.character.classResources.actionSurgeUsed = current + 1;
        });
      },

      restoreActionSurge: () => {
        set((state) => {
          if (!state.character) return;
          const current = state.character.classResources.actionSurgeUsed;
          if (current <= 0) return;
          state.character.classResources.actionSurgeUsed = current - 1;
        });
      },

      useRage: () => {
        set((state) => {
          if (!state.character || state.character.class !== 'barbarian') return;
          const max = getRageChargesMax(state.character.level);
          const used = state.character.classResources.rageChargesUsed;
          if (used >= max) return;
          state.character.classResources.rageChargesUsed = used + 1;
        });
      },

      restoreRage: (count = 1) => {
        set((state) => {
          if (!state.character) return;
          const current = state.character.classResources.rageChargesUsed;
          state.character.classResources.rageChargesUsed = Math.max(0, current - count);
        });
      },

      toggleRecklessAttack: () => {
        set((state) => {
          if (!state.character || state.character.class !== 'barbarian') return;
          if (state.character.level < 2) return;
          state.character.classResources.recklessAttackActive =
            !state.character.classResources.recklessAttackActive;
        });
      },

      spendLayOnHands: (amount) => {
        set((state) => {
          if (!state.character || state.character.class !== 'paladin') return;
          const max = getLayOnHandsMax(state.character.level);
          const used = state.character.classResources.layOnHandsUsed;
          const spend = Math.min(amount, max - used);
          if (spend <= 0) return;
          state.character.classResources.layOnHandsUsed = used + spend;
          state.character.currentHP = Math.min(
            state.character.maxHP,
            state.character.currentHP + spend
          );
        });
      },

      restoreLayOnHands: (amount) => {
        set((state) => {
          if (!state.character) return;
          const current = state.character.classResources.layOnHandsUsed;
          state.character.classResources.layOnHandsUsed = Math.max(0, current - amount);
        });
      },

      spendKiPoints: (amount) => {
        set((state) => {
          if (!state.character || state.character.class !== 'monk') return;
          const max = getKiPointsMax(state.character.level);
          const used = state.character.classResources.kiPointsUsed;
          if (used + amount > max) return;
          state.character.classResources.kiPointsUsed = used + amount;
        });
      },

      restoreKiPoints: (amount) => {
        set((state) => {
          if (!state.character) return;
          const current = state.character.classResources.kiPointsUsed;
          state.character.classResources.kiPointsUsed = Math.max(0, current - amount);
        });
      },

      // ── Sprint 2: Conditions ──────────────────────────────────────────────
      toggleCondition: (condition) => {
        set((state) => {
          if (!state.character) return;
          state.character.conditions[condition] = !state.character.conditions[condition];
        });
      },

      // ── Sprint 2: Rests ───────────────────────────────────────────────────
      performShortRest: (numDice) => {
        set((state) => {
          if (!state.character) return;
          const available = state.character.hitDice.filter((d) => !d.expended);
          const toSpend = Math.min(numDice, available.length);
          if (toSpend <= 0) return;

          const classDef = CLASSES[state.character.class];
          const conMod = getAbilityModifier(state.character.abilityScores.con);
          let totalHealing = 0;

          let spent = 0;
          for (const die of state.character.hitDice) {
            if (spent >= toSpend) break;
            if (!die.expended) {
              const roll = Math.floor(Math.random() * classDef.hitDie) + 1;
              totalHealing += Math.max(1, roll + conMod);
              die.expended = true;
              spent++;
            }
          }

          state.character.currentHP = Math.min(
            state.character.maxHP,
            state.character.currentHP + totalHealing
          );

          // Recover short-rest class resources
          const cls = state.character.class;
          if (cls === 'fighter') {
            state.character.classResources.secondWindUsed = false;
            state.character.classResources.actionSurgeUsed = 0;
          }
          if (cls === 'monk') {
            state.character.classResources.kiPointsUsed = 0;
          }

          // Sprint 3: Warlock pact magic slots recover on short rest
          if (cls === 'warlock') {
            state.character.pactMagicExpended = 0;
          }
        });
      },

      performLongRest: () => {
        set((state) => {
          if (!state.character) return;
          // Full HP restore
          state.character.currentHP = state.character.maxHP;
          state.character.tempHP = 0;
          state.character.deathSaves = { successes: 0, failures: 0, stable: false, dead: false };

          // Restore hit dice: floor(total / 2), minimum 1
          const total = state.character.hitDice.length;
          const restoreCount = Math.max(1, Math.floor(total / 2));
          let restored = 0;
          for (const die of state.character.hitDice) {
            if (restored >= restoreCount) break;
            if (die.expended) {
              die.expended = false;
              restored++;
            }
          }

          // Restore all class resources (long rest)
          state.character.classResources.secondWindUsed = false;
          state.character.classResources.actionSurgeUsed = 0;
          state.character.classResources.rageChargesUsed = 0;
          state.character.classResources.recklessAttackActive = false;
          state.character.classResources.layOnHandsUsed = 0;
          state.character.classResources.kiPointsUsed = 0;

          // Sprint 3: Restore ALL spell slots on long rest
          state.character.spellSlotsExpended = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          state.character.pactMagicExpended = 0;
          state.character.arcaneRecoveryUsed = false;
        });
      },

      // ── Roll Log ──────────────────────────────────────────────────────────
      addToRollLog: (entry) => {
        set((state) => {
          state.sessionRollLog.unshift(entry);
          if (state.sessionRollLog.length > 100) {
            state.sessionRollLog = state.sessionRollLog.slice(0, 100);
          }
        });
      },

      clearRollLog: () => {
        set((state) => { state.sessionRollLog = []; });
      },

      // ── Sprint 3: Spell Slots ─────────────────────────────────────────────
      toggleSpellSlot: (levelIndex, pipIndex) => {
        set((state) => {
          if (!state.character) return;
          const expended = state.character.spellSlotsExpended[levelIndex] ?? 0;
          const availableSlots = getStandardSlots(
            state.character.class,
            state.character.level,
            state.character.subclass
          );
          const total = availableSlots[levelIndex] ?? 0;
          if (total === 0) return;

          if (pipIndex < expended) {
            // Pip is expended — restore one
            state.character.spellSlotsExpended[levelIndex] = Math.max(0, expended - 1);
          } else {
            // Pip is available — expend one
            state.character.spellSlotsExpended[levelIndex] = Math.min(total, expended + 1);
          }
        });
      },

      togglePactMagicSlot: (pipIndex) => {
        set((state) => {
          if (!state.character || state.character.class !== 'warlock') return;
          const pactInfo = getPactMagicSlots(state.character.level);
          const total = pactInfo.slots;
          const expended = state.character.pactMagicExpended;

          if (pipIndex < expended) {
            // Restore one
            state.character.pactMagicExpended = Math.max(0, expended - 1);
          } else {
            // Expend one
            state.character.pactMagicExpended = Math.min(total, expended + 1);
          }
        });
      },

      // ── Sprint 3: Spellbook/Prepared Spells ───────────────────────────────
      addToSpellbook: (spellId) => {
        set((state) => {
          if (!state.character) return;
          if (!state.character.spellbookIds.includes(spellId)) {
            state.character.spellbookIds.push(spellId);
          }
        });
      },

      removeFromSpellbook: (spellId) => {
        set((state) => {
          if (!state.character) return;
          state.character.spellbookIds = state.character.spellbookIds.filter((id) => id !== spellId);
          // Also remove from prepared if it was prepared
          state.character.preparedSpellIds = state.character.preparedSpellIds.filter(
            (id) => id !== spellId
          );
        });
      },

      addPreparedSpell: (spellId) => {
        set((state) => {
          if (!state.character) return;
          if (!state.character.preparedSpellIds.includes(spellId)) {
            state.character.preparedSpellIds.push(spellId);
          }
        });
      },

      removePreparedSpell: (spellId) => {
        set((state) => {
          if (!state.character) return;
          state.character.preparedSpellIds = state.character.preparedSpellIds.filter(
            (id) => id !== spellId
          );
        });
      },

      // ── Sprint 3: Active Spells & Concentration ───────────────────────────
      activateSpell: (spellId) => {
        set((state) => {
          if (!state.character) return;
          // Check if this spell is already active
          const alreadyActive = state.character.activeSpells.some((a) => a.spellId === spellId);
          if (alreadyActive) return;

          const entryId = `active-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
          state.character.activeSpells.push({
            id: entryId,
            spellId,
            activatedAt: Date.now(),
          });
        });
      },

      deactivateSpell: (entryId) => {
        set((state) => {
          if (!state.character) return;
          state.character.activeSpells = state.character.activeSpells.filter(
            (a) => a.id !== entryId
          );
        });
      },

      startConcentrationConflict: (newSpellId) => {
        set((state) => {
          state.pendingConcentrationSpell = newSpellId;
        });
      },

      confirmConcentrationSwitch: () => {
        set((state) => {
          if (!state.character) return;
          const newSpellId = state.pendingConcentrationSpell;
          if (!newSpellId) return;

          // Remove all currently active concentration spells using SPELLS data
          state.character.activeSpells = state.character.activeSpells.filter((entry) => {
            const spellData = SPELLS.find((s) => s.id === entry.spellId);
            return !spellData?.concentration;
          });

          // Activate the new concentration spell
          const entryId = `active-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
          state.character.activeSpells.push({
            id: entryId,
            spellId: newSpellId,
            activatedAt: Date.now(),
          });
          state.pendingConcentrationSpell = null;
        });
      },

      cancelConcentrationSwitch: () => {
        set((state) => {
          state.pendingConcentrationSpell = null;
        });
      },

      // ── Sprint 3: Arcane Recovery ─────────────────────────────────────────
      useArcaneRecovery: (recoverySlotsPerLevel) => {
        set((state) => {
          if (!state.character || state.character.class !== 'wizard') return;
          if (state.character.arcaneRecoveryUsed) return;

          // recoverySlotsPerLevel: index = slot level - 1, value = count to recover
          for (let i = 0; i < recoverySlotsPerLevel.length; i++) {
            const toRecover = recoverySlotsPerLevel[i] ?? 0;
            if (toRecover <= 0) continue;
            const available = getStandardSlots(
              state.character.class,
              state.character.level,
              state.character.subclass
            )[i] ?? 0;
            const currentExpended = state.character.spellSlotsExpended[i] ?? 0;
            const actualRecover = Math.min(toRecover, currentExpended);
            if (actualRecover > 0) {
              state.character.spellSlotsExpended[i] = currentExpended - actualRecover;
            }
            void available; // suppress unused warning
          }
          state.character.arcaneRecoveryUsed = true;
        });
      },

      // ── Misc ──────────────────────────────────────────────────────────────
      dismissStorageWarning: () => {
        set((state) => { state.storageWarning = null; });
      },
    })),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => {
        try {
          return localStorage;
        } catch {
          return {
            getItem: () => null,
            setItem: () => undefined,
            removeItem: () => undefined,
          };
        }
      }),
      // Exclude session roll log and pending concentration from persistence
      partialize: (state) => ({
        character: state.character,
        showWizard: state.showWizard,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.warn('Failed to rehydrate character state:', error);
          if (state) {
            state.storageWarning =
              'Unable to load saved character data. Working in memory-only mode.';
          }
          return;
        }
        if (!state?.character) return;

        const char = state.character;

        // ── Schema migration ──────────────────────────────────────────────
        if (typeof char.schemaVersion !== 'number') {
          console.warn('[dnd-sheet] Corrupted schema — resetting character');
          state.character = null;
          state.showWizard = true;
          return;
        }

        // Migrate v1 → v2: add Sprint 2 combat fields
        if (char.schemaVersion === 1) {
          (char as Character).equippedArmorId = null;
          (char as Character).shieldEquipped = false;
          (char as Character).manualACOverride = null;
          (char as Character).weapons = [];
          (char as Character).classResources = {
            secondWindUsed: false,
            actionSurgeUsed: 0,
            rageChargesUsed: 0,
            recklessAttackActive: false,
            layOnHandsUsed: 0,
            kiPointsUsed: 0,
          };
          (char as Character).conditions = { prone: false, grappled: false };
          char.schemaVersion = 2;
        }

        // Migrate v2 → v3: add Sprint 3 spell fields
        if (char.schemaVersion === 2) {
          (char as Character).subclass = null;
          (char as Character).spellSlotsExpended = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          (char as Character).pactMagicExpended = 0;
          (char as Character).spellbookIds = [];
          (char as Character).preparedSpellIds = [];
          (char as Character).activeSpells = [];
          (char as Character).arcaneRecoveryUsed = false;
          char.schemaVersion = 3;
        }

        if (char.schemaVersion !== SCHEMA_VERSION) {
          console.warn('[dnd-sheet] Unknown schema version — resetting character');
          state.character = null;
          state.showWizard = true;
          return;
        }

        // ── Field-level validation ────────────────────────────────────────
        try {
          const hasMandatoryFields =
            typeof char.name === 'string' &&
            typeof char.class === 'string' &&
            typeof char.level === 'number' &&
            typeof char.currentHP === 'number' &&
            typeof char.maxHP === 'number' &&
            Array.isArray(char.hitDice) &&
            Array.isArray(char.weapons) &&
            typeof char.classResources === 'object' &&
            char.classResources !== null &&
            typeof char.conditions === 'object' &&
            char.conditions !== null;

          if (!hasMandatoryFields) {
            throw new Error('Missing mandatory fields');
          }

          // Sprint 3 field validation
          if (!Array.isArray(char.spellSlotsExpended) || char.spellSlotsExpended.length !== 9) {
            char.spellSlotsExpended = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          }
          if (typeof char.pactMagicExpended !== 'number') char.pactMagicExpended = 0;
          if (!Array.isArray(char.spellbookIds)) char.spellbookIds = [];
          if (!Array.isArray(char.preparedSpellIds)) char.preparedSpellIds = [];
          if (!Array.isArray(char.activeSpells)) char.activeSpells = [];
          if (typeof char.arcaneRecoveryUsed !== 'boolean') char.arcaneRecoveryUsed = false;
          if (char.subclass !== null && typeof char.subclass !== 'string') char.subclass = null;

          // Coerce individual fields
          if (char.equippedArmorId !== null && typeof char.equippedArmorId !== 'string') {
            char.equippedArmorId = null;
          }
          if (typeof char.shieldEquipped !== 'boolean') char.shieldEquipped = false;
          if (char.manualACOverride !== null && typeof char.manualACOverride !== 'number') {
            char.manualACOverride = null;
          }

          const cr = char.classResources;
          if (typeof cr.secondWindUsed !== 'boolean') cr.secondWindUsed = false;
          if (typeof cr.actionSurgeUsed !== 'number') cr.actionSurgeUsed = 0;
          if (typeof cr.rageChargesUsed !== 'number') cr.rageChargesUsed = 0;
          if (typeof cr.recklessAttackActive !== 'boolean') cr.recklessAttackActive = false;
          if (typeof cr.layOnHandsUsed !== 'number') cr.layOnHandsUsed = 0;
          if (typeof cr.kiPointsUsed !== 'number') cr.kiPointsUsed = 0;

          const cond = char.conditions;
          if (typeof cond.prone !== 'boolean') cond.prone = false;
          if (typeof cond.grappled !== 'boolean') cond.grappled = false;

        } catch (validationError) {
          console.warn('[dnd-sheet] Validation failed, falling back to defaults:', validationError);
          state.storageWarning =
            'Some character data was invalid and has been reset to defaults.';
        }

        state.showWizard = false;
      },
    }
  )
);

// ─── Selector helpers ─────────────────────────────────────────────────────────
export const selectCharacter = (state: CharacterStore) => state.character;
export const selectShowWizard = (state: CharacterStore) => state.showWizard;
export const selectProficiencyBonus = (state: CharacterStore) =>
  state.character ? getProficiencyBonus(state.character.level) : 2;
