import type { ClassKey } from '../types';

export interface ClassFeatureDefinition {
  id: string;
  name: string;
  description: string;
  /** Minimum level to unlock this feature */
  unlockLevel: number;
  /** Whether this feature uses a trackable resource */
  hasResource: boolean;
  /** Resource reset type */
  restType: 'short' | 'long' | 'none';
}

export const CLASS_FEATURES: Partial<Record<ClassKey, ClassFeatureDefinition[]>> = {
  fighter: [
    {
      id: 'second_wind',
      name: 'Second Wind',
      description:
        'You can use a bonus action to regain HP equal to 1d10 + your fighter level. Once used, you must finish a short or long rest to use it again.',
      unlockLevel: 1,
      hasResource: true,
      restType: 'short',
    },
    {
      id: 'action_surge',
      name: 'Action Surge',
      description:
        'On your turn, you can push yourself beyond your normal limits for a moment. You take one additional action. Once used, you must finish a short or long rest to use it again.',
      unlockLevel: 2,
      hasResource: true,
      restType: 'short',
    },
  ],

  barbarian: [
    {
      id: 'rage',
      name: 'Rage',
      description:
        'On your turn, you can enter a rage as a bonus action. While raging, you have advantage on STR checks and saving throws, gain a bonus to melee damage, and have resistance to bludgeoning, piercing, and slashing damage.',
      unlockLevel: 1,
      hasResource: true,
      restType: 'long',
    },
    {
      id: 'reckless_attack',
      name: 'Reckless Attack',
      description:
        'When you make your first attack on your turn, you can decide to attack recklessly. Doing so gives you advantage on melee weapon attack rolls using STR during this turn, but attack rolls against you have advantage until your next turn.',
      unlockLevel: 2,
      hasResource: true,
      restType: 'none',
    },
  ],

  paladin: [
    {
      id: 'lay_on_hands',
      name: 'Lay on Hands',
      description:
        'Your blessed touch can heal wounds. You have a pool of healing power that replenishes when you take a long rest. With that pool, you can restore a total number of hit points equal to your paladin level × 5.',
      unlockLevel: 1,
      hasResource: true,
      restType: 'long',
    },
    {
      id: 'divine_smite',
      name: 'Divine Smite',
      description:
        'When you hit a creature with a melee weapon attack, you can expend one spell slot to deal radiant damage to the target, in addition to the weapon\'s damage.',
      unlockLevel: 2,
      hasResource: false,
      restType: 'none',
    },
  ],

  monk: [
    {
      id: 'martial_arts',
      name: 'Martial Arts',
      description:
        'Your practice of martial arts gives you mastery of combat styles that use unarmed strikes and monk weapons. You can use DEX instead of STR for attacks, and your unarmed strikes deal 1d4 (scaling with level) damage.',
      unlockLevel: 1,
      hasResource: false,
      restType: 'none',
    },
    {
      id: 'ki',
      name: 'Ki Points',
      description:
        'Starting at 2nd level, your training allows you to harness the mystic energy of ki. Your access to this energy is represented by a number of ki points equal to your monk level.',
      unlockLevel: 2,
      hasResource: true,
      restType: 'short',
    },
    {
      id: 'flurry_of_blows',
      name: 'Flurry of Blows',
      description:
        'Immediately after you take the Attack action on your turn, you can spend 1 ki point to make two unarmed strikes as a bonus action.',
      unlockLevel: 2,
      hasResource: false,
      restType: 'none',
    },
  ],
};

/** Returns features unlocked at or below the given level */
export function getUnlockedFeatures(
  classKey: ClassKey,
  level: number
): ClassFeatureDefinition[] {
  const features = CLASS_FEATURES[classKey] ?? [];
  return features.filter((f) => f.unlockLevel <= level);
}
