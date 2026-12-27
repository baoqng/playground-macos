// bloom-deps:
import { Board, Position, Move, RED_PALACE, BLACK_PALACE } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  if (piece.type !== 'advisor') {
    return [];
  }

  const palace = piece.color === 'red' ? RED_PALACE : BLACK_PALACE;
  const offsets: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const moves: Move[] = [];

  for (const [dR, dC] of offsets) {
    const tR = pos.row + dR;
    const tC = pos.col + dC;

    if (tR >= palace.rowMin && tR <= palace.rowMax && tC >= palace.colMin && tC <= palace.colMax) {
      const target = board[tR][tC];
      if (target === null || target.color !== piece.color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: tR, col: tC }
        });
      }
    }
  }

  return moves;
}