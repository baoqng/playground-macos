// bloom-deps:
import { Board, Piece, PieceType } from '../types';

export function createInitialBoard(): Board {
  const backRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

  const board: Board = [];

  // Row 0: white back rank
  board.push(backRank.map((type): Piece => ({ type, color: 'white' })));

  // Row 1: white pawns
  board.push(Array.from({ length: 8 }, (): Piece => ({ type: 'pawn', color: 'white' })));

  // Rows 2–5: empty
  for (let row = 2; row <= 5; row++) {
    board.push(Array.from({ length: 8 }, () => null));
  }

  // Row 6: black pawns
  board.push(Array.from({ length: 8 }, (): Piece => ({ type: 'pawn', color: 'black' })));

  // Row 7: black back rank
  board.push(backRank.map((type): Piece => ({ type, color: 'black' })));

  return board;
}