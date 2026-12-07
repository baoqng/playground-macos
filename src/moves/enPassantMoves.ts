// bloom-deps:
import { BoardState, Color, Move, Position } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getEnPassantMoves(
  board: BoardState,
  position: Position,
  color: Color,
  lastMove: Move | null
): Move[] {
  const moves: Move[] = [];

  if (lastMove === null) {
    return moves;
  }

  const { row, col } = position;

  // En passant is only valid when the pawn is on the correct rank:
  // White pawns must be on rank 5 (row index 4, since row 0 = rank 1)
  // Black pawns must be on rank 4 (row index 3)
  const enPassantRank = color === 'white' ? 4 : 3;

  if (row !== enPassantRank) {
    return moves;
  }

  // The last move must have been made by the opposing color
  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  // Check that the last move's piece at the destination is an opponent pawn
  const lastMoveTo = lastMove.to;
  const lastMoveFrom = lastMove.from;

  // Null guard on board access
  if (!isInBounds(lastMoveTo.row, lastMoveTo.col)) {
    return moves;
  }

  const pieceAtLastMoveDest = board[lastMoveTo.row]?.[lastMoveTo.col] ?? null;

  if (pieceAtLastMoveDest === null) {
    return moves;
  }

  if (pieceAtLastMoveDest.type !== 'pawn' || pieceAtLastMoveDest.color !== opponentColor) {
    return moves;
  }

  // The last move must have been a two-square pawn advance
  const rowDiff = Math.abs(lastMoveTo.row - lastMoveFrom.row);
  const colDiff = Math.abs(lastMoveTo.col - lastMoveFrom.col);

  if (rowDiff !== 2 || colDiff !== 0) {
    return moves;
  }

  // The opponent pawn must have landed on the same row as our pawn
  if (lastMoveTo.row !== row) {
    return moves;
  }

  // The opponent pawn must be in an adjacent column
  const colDistance = Math.abs(lastMoveTo.col - col);
  if (colDistance !== 1) {
    return moves;
  }

  // Determine the capture destination row
  // White captures upward (increasing row index toward black's side, row 7)
  // Black captures downward (decreasing row index toward white's side, row 0)
  const captureRow = color === 'white' ? row + 1 : row - 1;
  const captureCol = lastMoveTo.col;

  if (!isInBounds(captureRow, captureCol)) {
    return moves;
  }

  // The capture square must be empty (the captured pawn is on our rank, not the destination)
  const pieceAtCaptureDest = board[captureRow]?.[captureCol] ?? null;
  if (pieceAtCaptureDest !== null) {
    return moves;
  }

  const enPassantMove: Move = {
    from: { row, col },
    to: { row: captureRow, col: captureCol },
    isEnPassant: true,
  };

  moves.push(enPassantMove);

  return moves;
}