// bloom-deps:
export function handRankToString(handRank: number): string {
  switch (handRank) {
    case 10: return 'Royal Flush';
    case 9: return 'Straight Flush';
    case 8: return 'Four of a Kind';
    case 7: return 'Full House';
    case 6: return 'Flush';
    case 5: return 'Straight';
    case 4: return 'Three of a Kind';
    case 3: return 'Two Pair';
    case 2: return 'One Pair';
    case 1: return 'High Card';
    default: return 'Unknown';
  }
}