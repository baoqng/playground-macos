// bloom-deps:
import { BoardState, Color, Move } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(state: BoardState, color: Color): Move[] {
  const moves: Move[] = [];
  const row = color === Color.White ? 0 : 7;
  const board = state.board;
  const castlingRights = state.castlingRights;
  const opponentColor = color === Color.White ? Color.Black : Color.White;

  const kingsideRight = color === Color.White
    ? castlingRights.whiteKingside
    : castlingRights.blackKingside;

  const queensideRight = color === Color.White
    ? castlingRights.whiteQueenside
    : castlingRights.blackQueenside;

  // King must not currently be in check
  const kingInCheck = isSquareAttacked(board, row, 4, opponentColor);
  if (kingInCheck) {
    return [];
  }

  // Kingside castling
  if (kingsideRight) {
    const f5Empty = board[row][5] === null;
    const g6Empty = board[row][6] === null;

    if (f5Empty && g6Empty) {
      const f5Attacked = isSquareAttacked(board, row, 5, opponentColor);
      const g6Attacked = isSquareAttacked(board, row, 6, opponentColor);

      if (!f5Attacked && !g6Attacked) {
        const kingsideMove: Move = {
          from: { row, col: 4 },
          to: { row, col: 6 },
          isCastling: true,
        };
        moves.push(kingsideMove);
      }
    }
  }

  // Queenside castling
  if (queensideRight) {
    const b1Empty = board[row][1] === null;
    const c2Empty = board[row][2] === null;
    const d3Empty = board[row][3] === null;

    if (b1Empty && c2Empty && d3Empty) {
      const c2Attacked = isSquareAttacked(board, row, 2, opponentColor);
      const d3Attacked = isSquareAttacked(board, row, 3, opponentColor);

      if (!c2Attacked && !d3Attacked) {
        const queensideMove: Move = {
          from: { row, col: 4 },
          to: { row, col: 2 },
          isCastling: true,
        };
        moves.push(queensideMove);
      }
    }
  }

  return moves;
}