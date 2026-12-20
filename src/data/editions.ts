export type EditionId = 'base' | 'pok' | 'te';

export interface PlayerColor {
  id: string;
  name: string;
  hex: string;
  /** Text color that stays readable on top of `hex`. */
  ink: string;
}

const BASE_COLORS: PlayerColor[] = [
  { id: 'red', name: 'Red', hex: '#d33a3a', ink: '#fff' },
  { id: 'blue', name: 'Blue', hex: '#2f6fd6', ink: '#fff' },
  { id: 'green', name: 'Green', hex: '#2e9e4f', ink: '#fff' },
  { id: 'yellow', name: 'Yellow', hex: '#f2cc2f', ink: '#111' },
  { id: 'purple', name: 'Purple', hex: '#8a4fd1', ink: '#fff' },
  { id: 'black', name: 'Black', hex: '#2a2a2a', ink: '#fff' },
];

const POK_COLORS: PlayerColor[] = [
  { id: 'orange', name: 'Orange', hex: '#f0842c', ink: '#111' },
  { id: 'pink', name: 'Pink', hex: '#e86fb2', ink: '#111' },
];

export interface Edition {
  id: EditionId;
  name: string;
  minPlayers: number;
  maxPlayers: number;
  colors: PlayerColor[];
  /** Expansion sets whose factions are available. */
  factionSets: EditionId[];
  /** Strategy cards that use a revised version in this edition. */
  revisedStrategyCards: number[];
}

export const EDITIONS: Record<EditionId, Edition> = {
  base: {
    id: 'base',
    name: 'Vanilla (base game)',
    minPlayers: 3,
    maxPlayers: 6,
    colors: BASE_COLORS,
    factionSets: ['base'],
    revisedStrategyCards: [],
  },
  pok: {
    id: 'pok',
    name: 'Prophecy of Kings',
    minPlayers: 3,
    maxPlayers: 8,
    colors: [...BASE_COLORS, ...POK_COLORS],
    factionSets: ['base', 'pok'],
    revisedStrategyCards: [],
  },
  te: {
    id: 'te',
    name: "Thunder's Edge (with PoK)",
    minPlayers: 3,
    maxPlayers: 8,
    colors: [...BASE_COLORS, ...POK_COLORS],
    factionSets: ['base', 'pok', 'te'],
    // Thunder's Edge replaces Construction and Warfare with revised versions.
    revisedStrategyCards: [4, 6],
  },
};

export const EDITION_LIST: Edition[] = [EDITIONS.base, EDITIONS.pok, EDITIONS.te];

export function colorById(id: string): PlayerColor | undefined {
  return [...BASE_COLORS, ...POK_COLORS].find((c) => c.id === id);
}
