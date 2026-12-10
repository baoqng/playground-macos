// bloom-deps:
import { Board, Color, GameState, Move } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(
  board: Board,
  color: Color,
  castlingRights: GameState['castlingRights']
): Move[] {
  const moves: Move[] = [];
  const backRank = color === 'white' ? 7 : 0;
  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  const kingsideRight = color === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;
  const queensideRight = color === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  // Kingside castling
  if (kingsideRight) {
    const king = board[backRank][4];
    const rook = board[backRank][7];

    if (
      king !== null && king.type === 'king' && king.color === color &&
      rook !== null && rook.type === 'rook' && rook.color === color &&
      board[backRank][5] === null &&
      board[backRank][6] === null &&
      !isSquareAttacked(board, { row: backRank, col: 4 }, opponentColor) &&
      !isSquareAttacked(board, { row: backRank, col: 5 }, opponentColor) &&
      !isSquareAttacked(board, { row: backRank, col: 6 }, opponentColor)
    ) {
      moves.push({
        from: { row: backRank, col: 4 },
        to: { row: backRank, col: 6 },
        isCastling: true
      });
    }
  }

  // Queenside castling
  if (queensideRight) {
    const king = board[backRank][4];
    const rook = board[backRank][0];

    if (
      king !== null && king.type === 'king' && king.color === color &&
      rook !== null && rook.type === 'rook' && rook.color === color &&
      board[backRank][1] === null &&
      board[backRank][2] === null &&
      board[backRank][3] === null &&
      !isSquareAttacked(board, { row: backRank, col: 4 }, opponentColor) &&
      !isSquareAttacked(board, { row: backRank, col: 3 }, opponentColor) &&
      !isSquareAttacked(board, { row: backRank, col: 2 }, opponentColor)
    ) {
      moves.push({
        from: { row: backRank, col: 4 },
        to: { row: backRank, col: 2 },
        isCastling: true
      });
    }
  }

  return moves;
}