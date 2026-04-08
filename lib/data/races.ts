export interface RaceDefinition {
  key: string;
  name: string;
  speed: number;
  description: string;
  abilityBonuses: Partial<Record<string, number>>;
  traits: string[];
  size: 'Small' | 'Medium' | 'Large';
}

export const RACES: RaceDefinition[] = [
  {
    key: 'human',
    name: 'Human',
    speed: 30,
    description: 'Humans are the most adaptable and ambitious people among the common races.',
    abilityBonuses: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 },
    traits: ['Extra Language', 'Extra Skill'],
    size: 'Medium',
  },
  {
    key: 'elf',
    name: 'Elf',
    speed: 30,
    description: 'Elves are a magical people of otherworldly grace, living in places of ethereal beauty.',
    abilityBonuses: { dex: 2 },
    traits: ['Darkvision', 'Keen Senses', 'Fey Ancestry', 'Trance'],
    size: 'Medium',
  },
  {
    key: 'dwarf',
    name: 'Dwarf',
    speed: 25,
    description: 'Bold and hardy, dwarves are known as skilled warriors, miners, and workers of stone and metal.',
    abilityBonuses: { con: 2 },
    traits: ['Darkvision', 'Dwarven Resilience', 'Stonecunning', 'Tool Proficiency'],
    size: 'Medium',
  },
  {
    key: 'halfling',
    name: 'Halfling',
    speed: 25,
    description: 'The diminutive halflings survive in a world full of larger creatures by avoiding notice.',
    abilityBonuses: { dex: 2 },
    traits: ['Lucky', 'Brave', 'Halfling Nimbleness'],
    size: 'Small',
  },
  {
    key: 'gnome',
    name: 'Gnome',
    speed: 25,
    description: 'A gnome\'s energy and enthusiasm for living shines through every inch of his or her tiny body.',
    abilityBonuses: { int: 2 },
    traits: ['Darkvision', 'Gnome Cunning'],
    size: 'Small',
  },
  {
    key: 'half-elf',
    name: 'Half-Elf',
    speed: 30,
    description: 'Half-elves combine what some say are the best qualities of their elf and human parents.',
    abilityBonuses: { cha: 2 },
    traits: ['Darkvision', 'Fey Ancestry', 'Skill Versatility'],
    size: 'Medium',
  },
  {
    key: 'half-orc',
    name: 'Half-Orc',
    speed: 30,
    description: 'Whether united under the leadership of a mighty warlock or having fought off monster hordes, half-orcs have proven their mettle.',
    abilityBonuses: { str: 2, con: 1 },
    traits: ['Darkvision', 'Menacing', 'Relentless Endurance', 'Savage Attacks'],
    size: 'Medium',
  },
  {
    key: 'tiefling',
    name: 'Tiefling',
    speed: 30,
    description: 'To be greeted with stares and whispers, to suffer violence and insult on the street... all this is the tiefling\'s lot.',
    abilityBonuses: { int: 1, cha: 2 },
    traits: ['Darkvision', 'Hellish Resistance', 'Infernal Legacy'],
    size: 'Medium',
  },
  {
    key: 'dragonborn',
    name: 'Dragonborn',
    speed: 30,
    description: 'Dragonborn look very much like dragons standing erect in humanoid form, though they lack wings or a tail.',
    abilityBonuses: { str: 2, cha: 1 },
    traits: ['Draconic Ancestry', 'Breath Weapon', 'Damage Resistance'],
    size: 'Medium',
  },
  {
    key: 'aasimar',
    name: 'Aasimar',
    speed: 30,
    description: 'Aasimar bear within their souls the light of the heavens.',
    abilityBonuses: { cha: 2 },
    traits: ['Darkvision', 'Celestial Resistance', 'Healing Hands', 'Light Bearer'],
    size: 'Medium',
  },
];
