// bloom-deps:
import { Board, Position, Color } from '../types';

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r <= 9 && c >= 0 && c <= 8;
}

export function isSquareAttackedBy(board: Board, pos: Position, attackerColor: Color): boolean {
  const R = pos.row;
  const C = pos.col;

  // 1. General check
  const generalCandidates = [
    [R - 1, C],
    [R + 1, C],
    [R, C - 1],
    [R, C + 1],
  ];
  for (const [r, c] of generalCandidates) {
    if (!inBounds(r, c)) continue;
    const piece = board[r][c];
    if (piece && piece.type === 'general' && piece.color === attackerColor) {
      // Check palace bounds for attackerColor
      if (attackerColor === 'red') {
        if (r >= 7 && r <= 9 && c >= 3 && c <= 5) return true;
      } else {
        if (r >= 0 && r <= 2 && c >= 3 && c <= 5) return true;
      }
    }
  }

  // 2. Advisor check
  const advisorCandidates = [
    [R - 1, C - 1],
    [R - 1, C + 1],
    [R + 1, C - 1],
    [R + 1, C + 1],
  ];
  for (const [r, c] of advisorCandidates) {
    if (!inBounds(r, c)) continue;
    const piece = board[r][c];
    if (piece && piece.type === 'advisor' && piece.color === attackerColor) {
      if (attackerColor === 'red') {
        if (r >= 7 && r <= 9 && c >= 3 && c <= 5) return true;
      } else {
        if (r >= 0 && r <= 2 && c >= 3 && c <= 5) return true;
      }
    }
  }

  // 3. Elephant check
  const elephantCandidates: [number, number, number, number][] = [
    [R - 2, C - 2, R - 1, C - 1],
    [R - 2, C + 2, R - 1, C + 1],
    [R + 2, C - 2, R + 1, C - 1],
    [R + 2, C + 2, R + 1, C + 1],
  ];
  for (const [eR, eC, bR, bC] of elephantCandidates) {
    if (!inBounds(eR, eC)) continue;
    const piece = board[eR][eC];
    if (piece && piece.type === 'elephant' && piece.color === attackerColor) {
      // Check own side of river
      if (attackerColor === 'red' && !(eR >= 5 && eR <= 9)) continue;
      if (attackerColor === 'black' && !(eR >= 0 && eR <= 4)) continue;
      // Check blocker
      if (!inBounds(bR, bC)) continue;
      if (board[bR][bC] === null) return true;
    }
  }

  // 4. Horse check
  // 8 (horsePos, blocker) pairs derived from horse candidate coordinates
  const horsePairs: [number, number, number, number][] = [
    [R + 2, C + 1, R + 1, C + 1],
    [R + 2, C - 1, R + 1, C - 1],
    [R - 2, C + 1, R - 1, C + 1],
    [R - 2, C - 1, R - 1, C - 1],
    [R + 1, C + 2, R + 1, C + 1],
    [R + 1, C - 2, R + 1, C - 1],
    [R - 1, C + 2, R - 1, C + 1],
    [R - 1, C - 2, R - 1, C - 1],
  ];
  for (const [hR, hC, bR, bC] of horsePairs) {
    if (!inBounds(hR, hC)) continue;
    const piece = board[hR][hC];
    if (piece && piece.type === 'horse' && piece.color === attackerColor) {
      if (!inBounds(bR, bC)) continue;
      if (board[bR][bC] === null) return true;
    }
  }

  // 5. Chariot check
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const [dr, dc] of directions) {
    let r = R + dr;
    let c = C + dc;
    while (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null) {
        if (piece.type === 'chariot' && piece.color === attackerColor) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // 6. Cannon check
  for (const [dr, dc] of directions) {
    let r = R + dr;
    let c = C + dc;
    let foundScreen = false;
    while (inBounds(r, c)) {
      const piece = board[r][c];
      if (!foundScreen) {
        if (piece !== null) {
          foundScreen = true;
        }
      } else {
        if (piece !== null) {
          if (piece.type === 'cannon' && piece.color === attackerColor) return true;
          break;
        }
      }
      r += dr;
      c += dc;
    }
  }

  // 7. Soldier check
  if (attackerColor === 'red') {
    // Red soldier always attacks upward: soldier at [R+1,C] attacks [R,C]
    if (inBounds(R + 1, C)) {
      const piece = board[R + 1][C];
      if (piece && piece.type === 'soldier' && piece.color === 'red') return true;
    }
    // Red soldier lateral attack (crossed river: sR <= 4, i.e. soldier row R <= 4)
    if (R <= 4) {
      if (inBounds(R, C - 1)) {
        const piece = board[R][C - 1];
        if (piece && piece.type === 'soldier' && piece.color === 'red') return true;
      }
      if (inBounds(R, C + 1)) {
        const piece = board[R][C + 1];
        if (piece && piece.type === 'soldier' && piece.color === 'red') return true;
      }
    }
  } else {
    // Black soldier always attacks downward: soldier at [R-1,C] attacks [R,C]
    if (inBounds(R - 1, C)) {
      const piece = board[R - 1][C];
      if (piece && piece.type === 'soldier' && piece.color === 'black') return true;
    }
    // Black soldier lateral attack (crossed river: sR >= 5, i.e. soldier row R >= 5)
    if (R >= 5) {
      if (inBounds(R, C - 1)) {
        const piece = board[R][C - 1];
        if (piece && piece.type === 'soldier' && piece.color === 'black') return true;
      }
      if (inBounds(R, C + 1)) {
        const piece = board[R][C + 1];
        if (piece && piece.type === 'soldier' && piece.color === 'black') return true;
      }
    }
  }

  return false;
}