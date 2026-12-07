// bloom-deps:
import { BoardState, Color, Move } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(board: BoardState, color: Color): Move[] {
  try {
    const moves: Move[] = [];

    const row = color === Color.White ? 7 : 0;
    const kingCol = 4;
    const oppositeColor = color === Color.White ? Color.Black : Color.White;

    const kingSquare = { row, col: kingCol };

    // King must not be in check
    if (isSquareAttacked(board, kingSquare, oppositeColor)) {
      return [];
    }

    const castlingRights = board.castlingRights;

    // Kingside castling
    const kingsideRight = color === Color.White
      ? castlingRights.whiteKingside
      : castlingRights.blackKingside;

    if (kingsideRight) {
      try {
        // Squares between king (col 4) and rook (col 7): cols 5 and 6 must be empty
        const col5Empty = board.board[row][5] === null;
        const col6Empty = board.board[row][6] === null;

        if (col5Empty && col6Empty) {
          // King must not pass through attacked square (col 5) or land on attacked square (col 6)
          const passThroughSquare = { row, col: 5 };
          const destinationSquare = { row, col: 6 };

          const passThroughAttacked = isSquareAttacked(board, passThroughSquare, oppositeColor);
          const destinationAttacked = isSquareAttacked(board, destinationSquare, oppositeColor);

          if (!passThroughAttacked && !destinationAttacked) {
            moves.push({
              from: { row, col: kingCol },
              to: { row, col: 6 },
              castling: 'kingside'
            });
          }
        }
      } catch {
        // Gracefully handle any error in kingside castling check
      }
    }

    // Queenside castling
    const queensideRight = color === Color.White
      ? castlingRights.whiteQueenside
      : castlingRights.blackQueenside;

    if (queensideRight) {
      try {
        // Squares between king (col 4) and rook (col 0): cols 1, 2, and 3 must be empty
        const col1Empty = board.board[row][1] === null;
        const col2Empty = board.board[row][2] === null;
        const col3Empty = board.board[row][3] === null;

        if (col1Empty && col2Empty && col3Empty) {
          // King must not pass through attacked square (col 3) or land on attacked square (col 2)
          const passThroughSquare = { row, col: 3 };
          const destinationSquare = { row, col: 2 };

          const passThroughAttacked = isSquareAttacked(board, passThroughSquare, oppositeColor);
          const destinationAttacked = isSquareAttacked(board, destinationSquare, oppositeColor);

          if (!passThroughAttacked && !destinationAttacked) {
            moves.push({
              from: { row, col: kingCol },
              to: { row, col: 2 },
              castling: 'queenside'
            });
          }
        }
      } catch {
        // Gracefully handle any error in queenside castling check
      }
    }

    return moves;
  } catch {
    // Handle any unexpected errors gracefully
    return [];
  }
}