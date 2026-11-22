import { RevealStyle } from '../../types';

export interface RevealStyleDefinition {
  id: RevealStyle;
  label: string;
  shortLabel: string;
  stageTitle: string;
  primaryAction: string;
  loadingAction: string;
  retryAction: string;
  shortcutVerb: string;
}

export const REVEAL_STYLE_DEFINITIONS: Record<RevealStyle, RevealStyleDefinition> = {
  wheel: {
    id: 'wheel',
    label: 'Spinning Wheel',
    shortLabel: 'Wheel',
    stageTitle: 'Spinning Wheel',
    primaryAction: 'Spin the Wheel',
    loadingAction: 'Spinning…',
    retryAction: 'Spin Again',
    shortcutVerb: 'spin',
  },
  'mystery-box': {
    id: 'mystery-box',
    label: 'Mystery Box',
    shortLabel: 'Mystery Box',
    stageTitle: 'Mystery Box Reveal',
    primaryAction: 'Open Mystery Box',
    loadingAction: 'Opening Box…',
    retryAction: 'Open Another Box',
    shortcutVerb: 'open box',
  },
  'slot-machine': {
    id: 'slot-machine',
    label: 'Slot Machine',
    shortLabel: 'Slots',
    stageTitle: 'Slot Machine Reels',
    primaryAction: 'Spin the Slots',
    loadingAction: 'Spinning Reels…',
    retryAction: 'Spin Reels Again',
    shortcutVerb: 'spin reels',
  },
  'card-flip': {
    id: 'card-flip',
    label: 'Card Flip',
    shortLabel: 'Card Flip',
    stageTitle: 'Playing Card Reveal',
    primaryAction: 'Draw a Card',
    loadingAction: 'Drawing Card…',
    retryAction: 'Draw Another Card',
    shortcutVerb: 'draw card',
  },
  'name-shuffle': {
    id: 'name-shuffle',
    label: 'Name Shuffle',
    shortLabel: 'Shuffle',
    stageTitle: 'Name Shuffle',
    primaryAction: 'Pick a Name',
    loadingAction: 'Shuffling Names…',
    retryAction: 'Pick Another Name',
    shortcutVerb: 'pick a name',
  },
  spotlight: {
    id: 'spotlight',
    label: 'Spotlight',
    shortLabel: 'Spotlight',
    stageTitle: 'Stage Spotlight Reveal',
    primaryAction: 'Reveal Winner',
    loadingAction: 'Revealing Winner…',
    retryAction: 'Reveal Again',
    shortcutVerb: 'reveal winner',
  },
};

export const REVEAL_STYLE_LIST: RevealStyleDefinition[] = [
  REVEAL_STYLE_DEFINITIONS.wheel,
  REVEAL_STYLE_DEFINITIONS['mystery-box'],
  REVEAL_STYLE_DEFINITIONS['slot-machine'],
  REVEAL_STYLE_DEFINITIONS['card-flip'],
  REVEAL_STYLE_DEFINITIONS['name-shuffle'],
  REVEAL_STYLE_DEFINITIONS.spotlight,
];

/**
 * Returns the single authoritative primary button label, loading label,
 * retry label, and shortcut hint for the active reveal mode and winner count.
 */
export function getRevealActionMeta(
  style: RevealStyle,
  winnerCount: number,
  isSpinning: boolean
): {
  buttonLabel: string;
  retryLabel: string;
  shortcutVerb: string;
  stageTitle: string;
} {
  const def = REVEAL_STYLE_DEFINITIONS[style] ?? REVEAL_STYLE_DEFINITIONS.wheel;
  const isMulti = winnerCount > 1;

  const buttonLabel = isSpinning
    ? isMulti
      ? `Picking ${winnerCount} Winners…`
      : def.loadingAction
    : isMulti
    ? `Pick ${winnerCount} Winners`
    : def.primaryAction;

  const retryLabel = isMulti ? `Pick ${winnerCount} More` : def.retryAction;
  const shortcutVerb = isMulti ? `pick ${winnerCount} winners` : def.shortcutVerb;

  return {
    buttonLabel,
    retryLabel,
    shortcutVerb,
    stageTitle: def.stageTitle,
  };
}
