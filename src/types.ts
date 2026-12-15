// bloom-deps:

export type Card = { rank: number; suit: string };

export type HandResult = { handRank: number; tiebreakers: number[] };

export type Player = {
  id: number;
  name: string;
  chips: number;
  holeCards: Card[];
  folded: boolean;
  allIn: boolean;
  currentBet: number;
};

export type SidePot = {
  amount: number;
  eligible: number[];
};

export type Action = {
  type: string;
  amount?: number;
};

export type GameState = {
  players: Player[];
  communityCards: Card[];
  pot: number;
  sidePots: SidePot[];
  deck: Card[];
  dealerIndex: number;
  currentPlayerIndex: number;
  stage: string;
  minRaise: number;
  currentBet: number;
  actedThisRound: Set<number>;
};

export const SUITS: string[] = ['h', 'd', 'c', 's'];

export const RANKS: number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export const ROYAL_FLUSH: number = 10;
export const STRAIGHT_FLUSH: number = 9;
export const FOUR_OF_A_KIND: number = 8;
export const FULL_HOUSE: number = 7;
export const FLUSH: number = 6;
export const STRAIGHT: number = 5;
export const THREE_OF_A_KIND: number = 4;
export const TWO_PAIR: number = 3;
export const ONE_PAIR: number = 2;
export const HIGH_CARD: number = 1;