export interface PhaseStep {
  id: string;
  title: string;
  detail?: string;
}

export const STATUS_STEPS: PhaseStep[] = [
  { id: 'score', title: 'Score objectives', detail: 'In initiative order, each player may score up to 1 public and 1 secret objective.' },
  { id: 'reveal', title: 'Reveal public objective', detail: 'The speaker reveals the next unrevealed public objective.' },
  { id: 'draw', title: 'Draw action cards', detail: 'Each player draws 1 action card.' },
  { id: 'remove', title: 'Remove command tokens', detail: 'Each player removes their command tokens from the game board.' },
  { id: 'gain', title: 'Gain and redistribute command tokens', detail: 'Each player gains 2 command tokens, then may redistribute tokens between their pools.' },
  { id: 'ready', title: 'Ready cards', detail: 'Ready all exhausted cards (planets, technologies, etc.).' },
  { id: 'repair', title: 'Repair units', detail: 'Repair all damaged units.' },
  { id: 'return', title: 'Return strategy cards', detail: 'Return all strategy cards to the common play area.' },
];

export const AGENDA_STEPS: PhaseStep[] = [
  { id: 'agenda1', title: 'First agenda', detail: 'Speaker reveals an agenda. Voting starts left of the speaker and goes clockwise; the speaker votes last. Resolve the outcome.' },
  { id: 'agenda2', title: 'Second agenda', detail: 'Repeat for a second agenda.' },
  { id: 'readyPlanets', title: 'Ready planets', detail: 'Ready all exhausted planets.' },
];
