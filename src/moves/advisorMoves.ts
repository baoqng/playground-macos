// bloom-deps:
import { Board, Position, Color, Move, RED_PALACE, BLACK_PALACE } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'advisor' || piece.color !== color) {
    return [];
  }

  const palace = color === 'red' ? RED_PALACE : BLACK_PALACE;
  const { rowMin, rowMax, colMin, colMax } = palace;

  const offsets = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of offsets) {
    const tR = pos.row + dr;
    const tC = pos.col + dc;

    if (tR >= rowMin && tR <= rowMax && tC >= colMin && tC <= colMax) {
      const target = board[tR][tC];
      if (target === null) {
        moves.push({ from: pos, to: { row: tR, col: tC } });
      } else if (target.color !== color) {
        moves.push({ from: pos, to: { row: tR, col: tC }, captured: target });
      }
    }
  }

  return moves;
}