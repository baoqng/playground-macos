// bloom-deps:
import { Piece, Position } from '../types';

export function getSoldierMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const candidates: Position[] = [];

  const isRedBeforeRiver = color === 'red' && pos.row >= 5;
  const isBlackBeforeRiver = color === 'black' && pos.row <= 4;
  const isRedAfterRiver = color === 'red' && pos.row <= 4;
  const isBlackAfterRiver = color === 'black' && pos.row >= 5;

  if (isRedBeforeRiver) {
    candidates.push({ row: pos.row - 1, col: pos.col });
  } else if (isBlackBeforeRiver) {
    candidates.push({ row: pos.row + 1, col: pos.col });
  } else if (isRedAfterRiver) {
    candidates.push({ row: pos.row - 1, col: pos.col });
    candidates.push({ row: pos.row, col: pos.col - 1 });
    candidates.push({ row: pos.row, col: pos.col + 1 });
  } else if (isBlackAfterRiver) {
    candidates.push({ row: pos.row + 1, col: pos.col });
    candidates.push({ row: pos.row, col: pos.col - 1 });
    candidates.push({ row: pos.row, col: pos.col + 1 });
  }

  return candidates.filter((candidate) => {
    if (candidate.row < 0 || candidate.row > 9) return false;
    if (candidate.col < 0 || candidate.col > 8) return false;
    const target = board[candidate.row][candidate.col];
    if (target && target.color === color) return false;
    return true;
  });
}