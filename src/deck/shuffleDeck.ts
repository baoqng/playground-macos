// bloom-deps:
import { Card } from '../types';

export function shuffleDeck(deck: Card[]): Card[] {
  for (let i = deck.length - 1; i >= 1; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }
  return deck;
}