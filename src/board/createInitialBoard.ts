// bloom-deps:
import { Board, Piece } from '../types';

export function createInitialBoard(): Board {
  const backRankTypes: Piece['type'][] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
  ];

  const board: Board = [];

  // Row 0: white back rank
  board.push(backRankTypes.map(type => ({ type, color: 'white' as const })));

  // Row 1: white pawns
  board.push(Array.from({ length: 8 }, () => ({ type: 'pawn' as const, color: 'white' as const })));

  // Rows 2-5: empty
  for (let row = 2; row <= 5; row++) {
    board.push(Array.from({ length: 8 }, () => null));
  }

  // Row 6: black pawns
  board.push(Array.from({ length: 8 }, () => ({ type: 'pawn' as const, color: 'black' as const })));

  // Row 7: black back rank
  board.push(backRankTypes.map(type => ({ type, color: 'black' as const })));

  return board;
}