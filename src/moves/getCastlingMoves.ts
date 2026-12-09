// bloom-deps:
import { Board, PieceColor, Move, CastlingRights } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';
import { getOpponentColor } from '../utils/getOpponentColor';

export function getCastlingMoves(
  board: Board,
  castlingRights: CastlingRights,
  color: PieceColor
): Move[] {
  const moves: Move[] = [];
  const row = color === 'white' ? 0 : 7;
  const opponentColor = getOpponentColor(color);
  const rights = castlingRights[color];

  // Kingside castling
  if (rights.kingSide) {
    const col5Empty = board[row][5] === null;
    const col6Empty = board[row][6] === null;

    if (col5Empty && col6Empty) {
      const col4Attacked = isSquareAttacked(board, { row, col: 4 }, opponentColor);
      const col5Attacked = isSquareAttacked(board, { row, col: 5 }, opponentColor);
      const col6Attacked = isSquareAttacked(board, { row, col: 6 }, opponentColor);

      if (!col4Attacked && !col5Attacked && !col6Attacked) {
        moves.push({
          from: { row, col: 4 },
          to: { row, col: 6 },
          isCastling: true,
        });
      }
    }
  }

  // Queenside castling
  if (rights.queenSide) {
    const col1Empty = board[row][1] === null;
    const col2Empty = board[row][2] === null;
    const col3Empty = board[row][3] === null;

    if (col1Empty && col2Empty && col3Empty) {
      const col2Attacked = isSquareAttacked(board, { row, col: 2 }, opponentColor);
      const col3Attacked = isSquareAttacked(board, { row, col: 3 }, opponentColor);
      const col4Attacked = isSquareAttacked(board, { row, col: 4 }, opponentColor);

      if (!col2Attacked && !col3Attacked && !col4Attacked) {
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