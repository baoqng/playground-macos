// bloom-deps:
import { Board, Position, Move, RED_PALACE, BLACK_PALACE } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row]?.[pos.col];
  if (!piece || piece.type !== 'advisor') {
    return [];
  }

  const palace = piece.color === 'red' ? RED_PALACE : BLACK_PALACE;
  const offsets: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const moves: Move[] = [];

  for (const [dR, dC] of offsets) {
    const target: Position = { row: pos.row + dR, col: pos.col + dC };

    if (
      target.row >= palace.rowMin &&
      target.row <= palace.rowMax &&
      target.col >= palace.colMin &&
      target.col <= palace.colMax
    ) {
      const targetPiece = board[target.row][target.col];
      if (targetPiece === null || targetPiece.color !== piece.color) {
        moves.push({ from: pos, to: target });
      }
    }
  }

  return moves;
}