// bloom-deps:
import { Card, Player } from '../types';

export function dealCards(deck: Card[], players: Player[], count: number): void {
  const nonFoldedPlayers = players.filter(player => player.folded === false);
  const nonFoldedCount = nonFoldedPlayers.length;

  if (nonFoldedCount === 0) {
    return;
  }

  for (let round = 0; round < count; round++) {
    if (deck.length < nonFoldedCount) {
      for (let i = 0; i < players.length; i++) {
        if (players[i].folded === false) {
          if (deck.length === 0) {
            return;
          }
          const card = deck.pop();
          if (card !== undefined) {
            players[i].holeCards.push(card);
          }
        }
      }
      return;
    }

    for (let i = 0; i < players.length; i++) {
      if (players[i].folded === false) {
        const card = deck.pop();
        if (card !== undefined) {
          players[i].holeCards.push(card);
        }
      }
    }
  }
}