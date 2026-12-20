import type { EditionId } from './editions';

export interface Faction {
  id: string;
  name: string;
  set: EditionId;
}

const f = (id: string, name: string, set: EditionId): Faction => ({ id, name, set });

export const NAALU_ID = 'naalu';

export const FACTIONS: Faction[] = [
  // Base game
  f('arborec', 'The Arborec', 'base'),
  f('letnev', 'The Barony of Letnev', 'base'),
  f('saar', 'The Clan of Saar', 'base'),
  f('muaat', 'The Embers of Muaat', 'base'),
  f('hacan', 'The Emirates of Hacan', 'base'),
  f('sol', 'The Federation of Sol', 'base'),
  f('creuss', 'The Ghosts of Creuss', 'base'),
  f('l1z1x', 'The L1Z1X Mindnet', 'base'),
  f('mentak', 'The Mentak Coalition', 'base'),
  f(NAALU_ID, 'The Naalu Collective', 'base'),
  f('nekro', 'The Nekro Virus', 'base'),
  f('sardakk', "Sardakk N'orr", 'base'),
  f('jolnar', 'The Universities of Jol-Nar', 'base'),
  f('winnu', 'The Winnu', 'base'),
  f('xxcha', 'The Xxcha Kingdom', 'base'),
  f('yin', 'The Yin Brotherhood', 'base'),
  f('yssaril', 'The Yssaril Tribes', 'base'),
  // Prophecy of Kings (+ Council Keleres from the Codex)
  f('argent', 'The Argent Flight', 'pok'),
  f('empyrean', 'The Empyrean', 'pok'),
  f('mahact', 'The Mahact Gene-Sorcerers', 'pok'),
  f('naazrokha', 'The Naaz-Rokha Alliance', 'pok'),
  f('nomad', 'The Nomad', 'pok'),
  f('titans', 'The Titans of Ul', 'pok'),
  f('cabal', "The Vuil'raith Cabal", 'pok'),
  f('keleres', 'The Council Keleres', 'pok'),
  // Thunder's Edge. Names still need checking against the official rulebook.
  f('crimson', 'The Crimson Rebellion', 'te'),
  f('deepwrought', 'The Deepwrought Scholarate', 'te'),
  f('firmament', 'The Firmament / The Obsidian', 'te'),
  f('bastion', 'The Last Bastion', 'te'),
  f('ralnel', 'The Ral Nel Consortium', 'te'),
];

export function factionsForSets(sets: EditionId[]): Faction[] {
  return FACTIONS.filter((x) => sets.includes(x.set)).sort((a, b) =>
    a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, '')),
  );
}

export function factionById(id: string): Faction | undefined {
  return FACTIONS.find((x) => x.id === id);
}
