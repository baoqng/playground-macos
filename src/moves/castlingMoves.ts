// bloom-deps:
import { Board, Color, Move, CastlingRights } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';
import { isKingInCheck } from '../detection/isKingInCheck';

export function getCastlingMoves(
  board: Board,
  color: Color,
  castlingRights: CastlingRights
): Move[] {
  try {
    const moves: Move[] = [];

    const row = color === 'white' ? 0 : 7;
    const opposingColor: Color = color === 'white' ? 'black' : 'white';

    // King must not currently be in check
    if (isKingInCheck(board, color)) {
      return [];
    }

    const kingSideRight = color === 'white' ? castlingRights.whiteKingSide : castlingRights.blackKingSide;
    const queenSideRight = color === 'white' ? castlingRights.whiteQueenSide : castlingRights.blackQueenSide;

    // Kingside castling
    if (kingSideRight) {
      try {
        const rook = board[row]?.[7];
        const sq5 = board[row]?.[5];
        const sq6 = board[row]?.[6];

        const rookExists = rook !== null && rook !== undefined && rook.type === 'rook' && rook.color === color;
        const intermediateEmpty = sq5 === null || sq5 === undefined;
        const destinationEmpty = sq6 === null || sq6 === undefined;

        if (rookExists && intermediateEmpty && destinationEmpty) {
          const sq5Attacked = isSquareAttacked(board, { row, col: 5 }, opposingColor);
          const sq6Attacked = isSquareAttacked(board, { row, col: 6 }, opposingColor);

          if (!sq5Attacked && !sq6Attacked) {
            moves.push({
              from: { row, col: 4 },
              to: { row, col: 6 },
              isCastling: true
            });
          }
        }
      } catch {
        // skip kingside if error
      }
    }

    // Queenside castling
    if (queenSideRight) {
      try {
        const rook = board[row]?.[0];
        const sq1 = board[row]?.[1];
        const sq2 = board[row]?.[2];
        const sq3 = board[row]?.[3];

        const rookExists = rook !== null && rook !== undefined && rook.type === 'rook' && rook.color === color;
        const sq1Empty = sq1 === null || sq1 === undefined;
        const sq2Empty = sq2 === null || sq2 === undefined;
        const sq3Empty = sq3 === null || sq3 === undefined;

        if (rookExists && sq1Empty && sq2Empty && sq3Empty) {
          const sq3Attacked = isSquareAttacked(board, { row, col: 3 }, opposingColor);
          const sq2Attacked = isSquareAttacked(board, { row, col: 2 }, opposingColor);

          if (!sq3Attacked && !sq2Attacked) {
            moves.push({
              from: { row, col: 4 },
              to: { row, col: 2 },
              isCastling: true
            });
          }
        }
      } catch {
        // skip queenside if error
      }
    }

    return moves;
  } catch {
    return [];
  }
}