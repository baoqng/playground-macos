// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row: R, col: C } = pos;

  // Check pos bounds
  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  // Check piece at pos
  const piece = board[R][C];
  if (piece === null) {
    return [];
  }
  if (piece.type !== 'horse') {
    return [];
  }
  if (piece.color !== 'red' && piece.color !== 'black') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const tryTarget = (tr: number, tc: number) => {
    if (!isInBounds(tr, tc)) return;
    const target = board[tr][tc];
    if (target === null || target.color !== color) {
      moves.push({ from: { row: R, col: C }, to: { row: tr, col: tc } });
    }
  };

  // Leg A: [R-1][C] (up)
  if (isInBounds(R - 1, C)) {
    if (board[R - 1][C] === null) {
      tryTarget(R - 2, C - 1);
      tryTarget(R - 2, C + 1);
    }
  }

  // Leg B: [R+1][C] (down)
  if (isInBounds(R + 1, C)) {
    if (board[R + 1][C] === null) {
      tryTarget(R + 2, C - 1);
      tryTarget(R + 2, C + 1);
    }
  }

  // Leg C: [R][C-1] (left)
  if (isInBounds(R, C - 1)) {
    if (board[R][C - 1] === null) {
      tryTarget(R - 1, C - 2);
      tryTarget(R + 1, C - 2);
    }
  }

  // Leg D: [R][C+1] (right)
  if (isInBounds(R, C + 1)) {
    if (board[R][C + 1] === null) {
      tryTarget(R - 1, C + 2);
      tryTarget(R + 1, C + 2);
    }
  }

  return moves;
}