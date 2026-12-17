// bloom-deps:
import { BoardType, Position, Color, Move } from '../types';

export function getSoldierMoves(board: BoardType, pos: Position, color: Color): Move[] {
  if (pos == null || pos === undefined) {
    return [];
  }

  const { row, col } = pos;

  if (
    row < 0 || row > 9 ||
    col < 0 || col > 8 ||
    board == null ||
    board[row] == null ||
    board[row][col] == null
  ) {
    return [];
  }

  const piece = board[row][col];
  if (piece == null || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const candidates: Array<{ row: number; col: number }> = [];

  if (color === 'red') {
    const crossedRiver = row <= 4;

    // Forward move (red moves toward row 0, decreasing row)
    candidates.push({ row: row - 1, col: col });

    if (crossedRiver) {
      // Sideways moves
      candidates.push({ row: row, col: col - 1 });
      candidates.push({ row: row, col: col + 1 });
    }
  } else {
    // color === 'black'
    const crossedRiver = row >= 5;

    // Forward move (black moves toward row 9, increasing row)
    candidates.push({ row: row + 1, col: col });

    if (crossedRiver) {
      // Sideways moves
      candidates.push({ row: row, col: col - 1 });
      candidates.push({ row: row, col: col + 1 });
    }
  }

  const moves: Move[] = [];

  for (const candidate of candidates) {
    const toRow = candidate.row;
    const toCol = candidate.col;

    // Check bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    // Check if destination is occupied by same color
    const destPiece = board[toRow][toCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    moves.push({
      from: pos,
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}