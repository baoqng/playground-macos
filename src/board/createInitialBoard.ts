// bloom-deps:
import { BoardState, Color, Piece, PieceType } from '../types';

export function createInitialBoard(): BoardState {
  const makeP = (type: PieceType, color: Color): Piece => ({ type, color });

  const backRank = (color: Color): Piece[] => [
    makeP(PieceType.Rook, color),
    makeP(PieceType.Knight, color),
    makeP(PieceType.Bishop, color),
    makeP(PieceType.Queen, color),
    makeP(PieceType.King, color),
    makeP(PieceType.Bishop, color),
    makeP(PieceType.Knight, color),
    makeP(PieceType.Rook, color),
  ];

  const pawnRank = (color: Color): Piece[] =>
    Array.from({ length: 8 }, () => makeP(PieceType.Pawn, color));

  const emptyRank = (): null[] => Array(8).fill(null);

  const board: BoardState = [
    backRank(Color.White),
    pawnRank(Color.White),
    emptyRank(),
    emptyRank(),
    emptyRank(),
    emptyRank(),
    pawnRank(Color.Black),
    backRank(Color.Black),
  ];

  return board;
}