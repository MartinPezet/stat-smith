import type { ArmorType } from '../types';

export interface ArmorItem {
  id: string;
  name: string;
  type: ArmorType;
  baseAC: number;
  stealthDisadvantage: boolean;
  strengthRequirement: number | null;
}

export const ARMOR_ITEMS: ArmorItem[] = [
  // Light Armor
  { id: 'padded', name: 'Padded', type: 'light', baseAC: 11, stealthDisadvantage: true, strengthRequirement: null },
  { id: 'leather', name: 'Leather', type: 'light', baseAC: 11, stealthDisadvantage: false, strengthRequirement: null },
  { id: 'studded_leather', name: 'Studded Leather', type: 'light', baseAC: 12, stealthDisadvantage: false, strengthRequirement: null },

  // Medium Armor
  { id: 'hide', name: 'Hide', type: 'medium', baseAC: 12, stealthDisadvantage: false, strengthRequirement: null },
  { id: 'chain_shirt', name: 'Chain Shirt', type: 'medium', baseAC: 13, stealthDisadvantage: false, strengthRequirement: null },
  { id: 'scale_mail', name: 'Scale Mail', type: 'medium', baseAC: 14, stealthDisadvantage: true, strengthRequirement: null },
  { id: 'breastplate', name: 'Breastplate', type: 'medium', baseAC: 14, stealthDisadvantage: false, strengthRequirement: null },
  { id: 'half_plate', name: 'Half Plate', type: 'medium', baseAC: 15, stealthDisadvantage: true, strengthRequirement: null },

  // Heavy Armor
  { id: 'ring_mail', name: 'Ring Mail', type: 'heavy', baseAC: 14, stealthDisadvantage: true, strengthRequirement: null },
  { id: 'chain_mail', name: 'Chain Mail', type: 'heavy', baseAC: 16, stealthDisadvantage: true, strengthRequirement: 13 },
  { id: 'splint', name: 'Splint', type: 'heavy', baseAC: 17, stealthDisadvantage: true, strengthRequirement: 15 },
  { id: 'plate', name: 'Plate', type: 'heavy', baseAC: 18, stealthDisadvantage: true, strengthRequirement: 15 },
];

export const ARMOR_MAP: Record<string, ArmorItem> = Object.fromEntries(
  ARMOR_ITEMS.map((a) => [a.id, a])
);

export function getArmorsByType(type: ArmorType): ArmorItem[] {
  return ARMOR_ITEMS.filter((a) => a.type === type);
}

export function getArmorById(id: string): ArmorItem | undefined {
  return ARMOR_MAP[id];
}
