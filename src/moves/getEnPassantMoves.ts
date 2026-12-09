// bloom-deps:
import { Board, Position, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getEnPassantMoves(
  board: Board,
  pos: Position,
  enPassantTarget: Position | null
): Move[] {
  if (enPassantTarget === null) {
    return [];
  }

  if (!isInBounds(enPassantTarget)) {
    throw new Error(
      `enPassantTarget is out of bounds: row=${enPassantTarget.row}, col=${enPassantTarget.col}`
    );
  }

  const piece = board[pos.row][pos.col];
  const color = piece!.color;

  if (color === 'white') {
    if (pos.row !== 4) {
      return [];
    }
    if (enPassantTarget.row !== 5) {
      return [];
    }
    const colDiff = enPassantTarget.col - pos.col;
    if (colDiff !== 1 && colDiff !== -1) {
      return [];
    }
    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: enPassantTarget.row, col: enPassantTarget.col },
      isEnPassant: true,
      capturedPiecePos: { row: 4, col: enPassantTarget.col },
    };
    return [move];
  } else {
    if (pos.row !== 3) {
      return [];
    }
    if (enPassantTarget.row !== 2) {
      return [];
    }
    const colDiff = enPassantTarget.col - pos.col;
    if (colDiff !== 1 && colDiff !== -1) {
      return [];
    }
    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: enPassantTarget.row, col: enPassantTarget.col },
      isEnPassant: true,
      capturedPiecePos: { row: 3, col: enPassantTarget.col },
    };
    return [move];
  }
}