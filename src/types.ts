export type BingoLetter = 'B' | 'I' | 'N' | 'G' | 'O';
export type ScreenMode = 'audience' | 'admin' | 'split';
export type PatternType =
  | 'line'
  | 'four_corners'
  | 'blackout'
  | 'letter_x'
  | 'letter_t'
  | 'letter_l'
  | 'letter_h'
  | 'inner_square'
  | 'custom';

export interface BingoNumber {
  number: number;
  letter: BingoLetter;
  called: boolean;
  calledOrder?: number; // Tracks order to easily know the absolute "latest" or previous ones
}

export interface GameState {
  numbers: BingoNumber[];
  history: number[]; // List of called numbers order
  proposedNumber: number | null; // Staged by admin, waiting to be confirmed on audience screen
  soundEnabled: boolean;
  isFullscreen: boolean;
  showResetModal: boolean;
  screenMode: ScreenMode;
}

export interface PlayerTicketCell {
  number: number;
  letter: BingoLetter;
  row: number;
  col: number;
  isFree?: boolean;
  stamped: boolean;
}

