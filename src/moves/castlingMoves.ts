// bloom-deps:
import { Board, Color, Move, CastlingRights } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(
  board: Board,
  color: Color,
  castlingRights: CastlingRights
): Move[] {
  const moves: Move[] = [];

  try {
    if (color === 'white') {
      const kingRow = 7;

      // White Kingside
      try {
        if (
          castlingRights.whiteKingside === true &&
          board[kingRow][4] !== null &&
          board[kingRow][4]!.type === 'king' &&
          board[kingRow][4]!.color === 'white' &&
          board[kingRow][7] !== null &&
          board[kingRow][7]!.type === 'rook' &&
          board[kingRow][7]!.color === 'white' &&
          board[kingRow][5] === null &&
          board[kingRow][6] === null &&
          !isSquareAttacked(board, kingRow, 4, 'black') &&
          !isSquareAttacked(board, kingRow, 5, 'black') &&
          !isSquareAttacked(board, kingRow, 6, 'black')
        ) {
          moves.push({
            fromRow: kingRow,
            fromCol: 4,
            toRow: kingRow,
            toCol: 6,
            isCastling: true,
          });
        }
      } catch (error) {
        throw new Error(`Error checking white kingside castling: ${error instanceof Error ? error.message : String(error)}`);
      }

      // White Queenside
      try {
        if (
          castlingRights.whiteQueenside === true &&
          board[kingRow][4] !== null &&
          board[kingRow][4]!.type === 'king' &&
          board[kingRow][4]!.color === 'white' &&
          board[kingRow][0] !== null &&
          board[kingRow][0]!.type === 'rook' &&
          board[kingRow][0]!.color === 'white' &&
          board[kingRow][1] === null &&
          board[kingRow][2] === null &&
          board[kingRow][3] === null &&
          !isSquareAttacked(board, kingRow, 4, 'black') &&
          !isSquareAttacked(board, kingRow, 3, 'black') &&
          !isSquareAttacked(board, kingRow, 2, 'black')
        ) {
          moves.push({
            fromRow: kingRow,
            fromCol: 4,
            toRow: kingRow,
            toCol: 2,
            isCastling: true,
          });
        }
      } catch (error) {
        throw new Error(`Error checking white queenside castling: ${error instanceof Error ? error.message : String(error)}`);
      }
    } else {
      const kingRow = 0;

      // Black Kingside
      try {
        if (
          castlingRights.blackKingside === true &&
          board[kingRow][4] !== null &&
          board[kingRow][4]!.type === 'king' &&
          board[kingRow][4]!.color === 'black' &&
          board[kingRow][7] !== null &&
          board[kingRow][7]!.type === 'rook' &&
          board[kingRow][7]!.color === 'black' &&
          board[kingRow][5] === null &&
          board[kingRow][6] === null &&
          !isSquareAttacked(board, kingRow, 4, 'white') &&
          !isSquareAttacked(board, kingRow, 5, 'white') &&
          !isSquareAttacked(board, kingRow, 6, 'white')
        ) {
          moves.push({
            fromRow: kingRow,
            fromCol: 4,
            toRow: kingRow,
            toCol: 6,
            isCastling: true,
          });
        }
      } catch (error) {
        throw new Error(`Error checking black kingside castling: ${error instanceof Error ? error.message : String(error)}`);
      }

      // Black Queenside
      try {
        if (
          castlingRights.blackQueenside === true &&
          board[kingRow][4] !== null &&
          board[kingRow][4]!.type === 'king' &&
          board[kingRow][4]!.color === 'black' &&
          board[kingRow][0] !== null &&
          board[kingRow][0]!.type === 'rook' &&
          board[kingRow][0]!.color === 'black' &&
          board[kingRow][1] === null &&
          board[kingRow][2] === null &&
          board[kingRow][3] === null &&
          !isSquareAttacked(board, kingRow, 4, 'white') &&
          !isSquareAttacked(board, kingRow, 3, 'white') &&
          !isSquareAttacked(board, kingRow, 2, 'white')
        ) {
          moves.push({
            fromRow: kingRow,
            fromCol: 4,
            toRow: kingRow,
            toCol: 2,
            isCastling: true,
          });
        }
      } catch (error) {
        throw new Error(`Error checking black queenside castling: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  } catch (error) {
    throw new Error(`getCastlingMoves failed: ${error instanceof Error ? error.message : String(error)}`);
  }

  return moves;
}