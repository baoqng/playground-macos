// bloom-deps:
import { Board, Color, Move, GameState } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(
  board: Board,
  castlingRights: GameState['castlingRights'],
  color: Color
): Move[] {
  const moves: Move[] = [];

  try {
    if (color === 'white') {
      // White kingside castling
      if (castlingRights.whiteKingside) {
        try {
          const king = board[7][4];
          const rook = board[7][7];

          const kingIsWhiteKing =
            king !== null && king.color === 'white' && king.type === 'king';
          const rookIsWhiteRook =
            rook !== null && rook.color === 'white' && rook.type === 'rook';
          const squaresEmpty =
            board[7][5] === null && board[7][6] === null;

          if (kingIsWhiteKing && rookIsWhiteRook && squaresEmpty) {
            const sq4Attacked = isSquareAttacked(board, { row: 7, col: 4 }, 'black');
            const sq5Attacked = isSquareAttacked(board, { row: 7, col: 5 }, 'black');
            const sq6Attacked = isSquareAttacked(board, { row: 7, col: 6 }, 'black');

            if (!sq4Attacked && !sq5Attacked && !sq6Attacked) {
              moves.push({
                from: { row: 7, col: 4 },
                to: { row: 7, col: 6 },
                isCastling: true,
                isEnPassant: false,
                isPromotion: false,
                capturedPiece: null,
              });
            }
          }
        } catch (err) {
          console.error('Error checking white kingside castling:', err);
        }
      }

      // White queenside castling
      if (castlingRights.whiteQueenside) {
        try {
          const king = board[7][4];
          const rook = board[7][0];

          const kingIsWhiteKing =
            king !== null && king.color === 'white' && king.type === 'king';
          const rookIsWhiteRook =
            rook !== null && rook.color === 'white' && rook.type === 'rook';
          const squaresEmpty =
            board[7][1] === null && board[7][2] === null && board[7][3] === null;

          if (kingIsWhiteKing && rookIsWhiteRook && squaresEmpty) {
            const sq4Attacked = isSquareAttacked(board, { row: 7, col: 4 }, 'black');
            const sq3Attacked = isSquareAttacked(board, { row: 7, col: 3 }, 'black');
            const sq2Attacked = isSquareAttacked(board, { row: 7, col: 2 }, 'black');

            if (!sq4Attacked && !sq3Attacked && !sq2Attacked) {
              moves.push({
                from: { row: 7, col: 4 },
                to: { row: 7, col: 2 },
                isCastling: true,
                isEnPassant: false,
                isPromotion: false,
                capturedPiece: null,
              });
            }
          }
        } catch (err) {
          console.error('Error checking white queenside castling:', err);
        }
      }
    } else {
      // Black kingside castling
      if (castlingRights.blackKingside) {
        try {
          const king = board[0][4];
          const rook = board[0][7];

          const kingIsBlackKing =
            king !== null && king.color === 'black' && king.type === 'king';
          const rookIsBlackRook =
            rook !== null && rook.color === 'black' && rook.type === 'rook';
          const squaresEmpty =
            board[0][5] === null && board[0][6] === null;

          if (kingIsBlackKing && rookIsBlackRook && squaresEmpty) {
            const sq4Attacked = isSquareAttacked(board, { row: 0, col: 4 }, 'white');
            const sq5Attacked = isSquareAttacked(board, { row: 0, col: 5 }, 'white');
            const sq6Attacked = isSquareAttacked(board, { row: 0, col: 6 }, 'white');

            if (!sq4Attacked && !sq5Attacked && !sq6Attacked) {
              moves.push({
                from: { row: 0, col: 4 },
                to: { row: 0, col: 6 },
                isCastling: true,
                isEnPassant: false,
                isPromotion: false,
                capturedPiece: null,
              });
            }
          }
        } catch (err) {
          console.error('Error checking black kingside castling:', err);
        }
      }

      // Black queenside castling
      if (castlingRights.blackQueenside) {
        try {
          const king = board[0][4];
          const rook = board[0][0];

          const kingIsBlackKing =
            king !== null && king.color === 'black' && king.type === 'king';
          const rookIsBlackRook =
            rook !== null && rook.color === 'black' && rook.type === 'rook';
          const squaresEmpty =
            board[0][1] === null && board[0][2] === null && board[0][3] === null;

          if (kingIsBlackKing && rookIsBlackRook && squaresEmpty) {
            const sq4Attacked = isSquareAttacked(board, { row: 0, col: 4 }, 'white');
            const sq3Attacked = isSquareAttacked(board, { row: 0, col: 3 }, 'white');
            const sq2Attacked = isSquareAttacked(board, { row: 0, col: 2 }, 'white');

            if (!sq4Attacked && !sq3Attacked && !sq2Attacked) {
              moves.push({
                from: { row: 0, col: 4 },
                to: { row: 0, col: 2 },
                isCastling: true,
                isEnPassant: false,
                isPromotion: false,
                capturedPiece: null,
              });
            }
          }
        } catch (err) {
          console.error('Error checking black queenside castling:', err);
        }
      }
    }
  } catch (err) {
    console.error('Error in getCastlingMoves:', err);
  }

  return moves;
}