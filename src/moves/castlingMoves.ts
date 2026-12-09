// bloom-deps:
import { BoardState, Color, Move } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(state: BoardState, color: Color): Move[] {
  const moves: Move[] = [];
  const row = color === Color.White ? 0 : 7;
  const board = state.board;
  const castlingRights = state.castlingRights;
  const oppositeColor = color === Color.White ? Color.Black : Color.White;

  // Check if king is currently in check
  const kingSquare = { row, col: 4 };
  if (isSquareAttacked(board, kingSquare, oppositeColor)) {
    return [];
  }

  // Kingside castling
  const kingsideRight = color === Color.White
    ? castlingRights.whiteKingside
    : castlingRights.blackKingside;

  if (kingsideRight) {
    // Squares between king (col 4) and rook (col 7) must be empty: cols 5 and 6
    const col5Empty = board[row][5] === null;
    const col6Empty = board[row][6] === null;

    if (col5Empty && col6Empty) {
      // King must not pass through or land on attacked squares: cols 5 and 6
      const col5Attacked = isSquareAttacked(board, { row, col: 5 }, oppositeColor);
      const col6Attacked = isSquareAttacked(board, { row, col: 6 }, oppositeColor);

      if (!col5Attacked && !col6Attacked) {
        moves.push({
          from: { row, col: 4 },
          to: { row, col: 6 },
          isCastling: true,
        });
      }
    }
  }

  // Queenside castling
  const queensideRight = color === Color.White
    ? castlingRights.whiteQueenside
    : castlingRights.blackQueenside;

  if (queensideRight) {
    // Squares between king (col 4) and rook (col 0) must be empty: cols 1, 2, and 3
    const col3Empty = board[row][3] === null;
    const col2Empty = board[row][2] === null;
    const col1Empty = board[row][1] === null;

    if (col1Empty && col2Empty && col3Empty) {
      // King must not pass through or land on attacked squares: cols 3 and 2
      const col3Attacked = isSquareAttacked(board, { row, col: 3 }, oppositeColor);
      const col2Attacked = isSquareAttacked(board, { row, col: 2 }, oppositeColor);

      if (!col3Attacked && !col2Attacked) {
        moves.push({
          from: { row, col: 4 },
          to: { row, col: 2 },
          isCastling: true,
        });
      }
    }
  }

  return moves;
}