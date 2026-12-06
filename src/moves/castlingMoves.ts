// bloom-deps:
import { GameState, Color, Move, Board, Position } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';
import { isKingInCheck } from '../detection/isKingInCheck';

function findKing(board: Board, color: Color): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece !== undefined && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}

export function getCastlingMoves(gameState: GameState, color: Color): Move[] {
  try {
    if (gameState === null || gameState === undefined) {
      return [];
    }
    if (color === null || color === undefined) {
      return [];
    }
    if (gameState.board === null || gameState.board === undefined) {
      return [];
    }
    if (gameState.castlingRights === null || gameState.castlingRights === undefined) {
      return [];
    }

    const board = gameState.board;
    const castlingRights = gameState.castlingRights;

    // If king is in check, no castling allowed
    if (isKingInCheck(board, color)) {
      return [];
    }

    const kingPos = findKing(board, color);
    if (kingPos === null) {
      return [];
    }

    // Convention: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
    const backRank = color === 'white' ? 7 : 0;

    // Verify king is on expected back rank square
    if (kingPos.row !== backRank || kingPos.col !== 4) {
      return [];
    }

    const moves: Move[] = [];

    // Determine castling rights for this color
    const kingsideRight = color === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;
    const queensideRight = color === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

    // Kingside castling: king moves from col 4 to col 6, rook from col 7 to col 5
    if (kingsideRight) {
      const kingsideClear =
        board[backRank][5] === null &&
        board[backRank][6] === null;

      if (kingsideClear) {
        // Check rook is present
        const kingsideRook = board[backRank][7];
        const rookPresent = kingsideRook !== null &&
          kingsideRook !== undefined &&
          kingsideRook.type === 'rook' &&
          kingsideRook.color === color;

        if (rookPresent) {
          // King must not pass through or land on attacked squares
          // King passes through col 5 and lands on col 6
          const col5Attacked = isSquareAttacked(board, { row: backRank, col: 5 }, color === 'white' ? 'black' : 'white');
          const col6Attacked = isSquareAttacked(board, { row: backRank, col: 6 }, color === 'white' ? 'black' : 'white');

          if (!col5Attacked && !col6Attacked) {
            moves.push({
              from: { row: backRank, col: 4 },
              to: { row: backRank, col: 6 },
              isCastling: true,
              castlingSide: 'kingside',
              capture: null,
            });
          }
        }
      }
    }

    // Queenside castling: king moves from col 4 to col 2, rook from col 0 to col 3
    if (queensideRight) {
      const queensideClear =
        board[backRank][1] === null &&
        board[backRank][2] === null &&
        board[backRank][3] === null;

      if (queensideClear) {
        // Check rook is present
        const queensideRook = board[backRank][0];
        const rookPresent = queensideRook !== null &&
          queensideRook !== undefined &&
          queensideRook.type === 'rook' &&
          queensideRook.color === color;

        if (rookPresent) {
          // King must not pass through or land on attacked squares
          // King passes through col 3 and lands on col 2
          const col3Attacked = isSquareAttacked(board, { row: backRank, col: 3 }, color === 'white' ? 'black' : 'white');
          const col2Attacked = isSquareAttacked(board, { row: backRank, col: 2 }, color === 'white' ? 'black' : 'white');

          if (!col3Attacked && !col2Attacked) {
            moves.push({
              from: { row: backRank, col: 4 },
              to: { row: backRank, col: 2 },
              isCastling: true,
              castlingSide: 'queenside',
              capture: null,
            });
          }
        }
      }
    }

    return moves;
  } catch {
    return [];
  }
}