export interface StrategyCard {
  /** Initiative number, 1–8. */
  id: number;
  name: string;
  hex: string;
}

export const STRATEGY_CARDS: StrategyCard[] = [
  { id: 1, name: 'Leadership', hex: '#c0392b' },
  { id: 2, name: 'Diplomacy', hex: '#e67e22' },
  { id: 3, name: 'Politics', hex: '#f1c40f' },
  { id: 4, name: 'Construction', hex: '#27ae60' },
  { id: 5, name: 'Trade', hex: '#16a085' },
  { id: 6, name: 'Warfare', hex: '#2980b9' },
  { id: 7, name: 'Technology', hex: '#1f4e9c' },
  { id: 8, name: 'Imperial', hex: '#8e44ad' },
];

export const POLITICS = 3;

export function cardById(id: number): StrategyCard {
  const card = STRATEGY_CARDS.find((c) => c.id === id);
  if (!card) throw new Error(`Unknown strategy card ${id}`);
  return card;
}
