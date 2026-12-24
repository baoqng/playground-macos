// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const candidates: Position[] = [];

  if (color === 'red') {
    const crossedRiver = pos.row <= 4;
    // Forward move (row decreases for red)
    candidates.push({ row: pos.row - 1, col: pos.col });
    if (crossedRiver) {
      // Sideways moves
      candidates.push({ row: pos.row, col: pos.col - 1 });
      candidates.push({ row: pos.row, col: pos.col + 1 });
    }
  } else {
    // black
    const crossedRiver = pos.row >= 5;
    // Forward move (row increases for black)
    candidates.push({ row: pos.row + 1, col: pos.col });
    if (crossedRiver) {
      // Sideways moves
      candidates.push({ row: pos.row, col: pos.col - 1 });
      candidates.push({ row: pos.row, col: pos.col + 1 });
    }
  }

  const moves: Move[] = [];

  for (const target of candidates) {
    const { row: tRow, col: tCol } = target;

    // Check bounds
    if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) {
      continue;
    }

    // Check target cell
    const targetPiece = board[tRow][tCol];
    if (targetPiece === null || targetPiece.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: tRow, col: tCol }
      });
    }
  }

  return moves;
}