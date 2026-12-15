// bloom-deps:
import { Card, SUITS, RANKS } from '../types';

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (let suitIndex = 0; suitIndex < SUITS.length; suitIndex++) {
    for (let rankIndex = 0; rankIndex < RANKS.length; rankIndex++) {
      deck.push({ rank: RANKS[rankIndex], suit: SUITS[suitIndex] });
    }
  }
  return deck;
}