// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const isOnBoard = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const canMoveTo = (r: number, c: number): boolean => {
    if (!isOnBoard(r, c)) return false;
    const target = board[r][c];
    return target === null || target.color !== color;
  };

  const addMove = (tR: number, tC: number): void => {
    if (canMoveTo(tR, tC)) {
      const target = board[tR][tC];
      const move: Move = {
        from: { row: pos.row, col: pos.col },
        to: { row: tR, col: tC },
        ...(target !== null ? { captured: target } : {}),
      };
      moves.push(move);
    }
  };

  if (color === 'red') {
    const crossedRiver = pos.row <= 4;
    // Forward for red is row - 1
    addMove(pos.row - 1, pos.col);
    if (crossedRiver) {
      // Also left and right
      addMove(pos.row, pos.col - 1);
      addMove(pos.row, pos.col + 1);
    }
  } else {
    // black
    const crossedRiver = pos.row >= 5;
    // Forward for black is row + 1
    addMove(pos.row + 1, pos.col);
    if (crossedRiver) {
      // Also left and right
      addMove(pos.row, pos.col - 1);
      addMove(pos.row, pos.col + 1);
    }
  }

  return moves;
}