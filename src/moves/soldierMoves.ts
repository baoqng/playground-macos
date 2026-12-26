// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Check if there's a soldier of the given color at pos
  if (!piece || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const canMoveTo = (r: number, c: number): boolean => {
    if (!isInBounds(r, c)) return false;
    const target = board[r][c];
    return target === null || target.color !== color;
  };

  const addMove = (toRow: number, toCol: number): void => {
    if (canMoveTo(toRow, toCol)) {
      moves.push({ from: { row, col }, to: { row: toRow, col: toCol } });
    }
  };

  if (color === 'red') {
    const crossedRiver = row <= 4;
    // Forward for red is row - 1
    addMove(row - 1, col);
    if (crossedRiver) {
      // Sideways moves
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // black
    const crossedRiver = row >= 5;
    // Forward for black is row + 1
    addMove(row + 1, col);
    if (crossedRiver) {
      // Sideways moves
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}