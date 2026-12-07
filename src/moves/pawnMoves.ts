// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getPawnMoves(
  board: (Piece | null)[][],
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  // Validate board is 8x8
  if (!board || board.length !== 8) {
    throw new Error('Board must be an 8×8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!board[i] || board[i].length !== 8) {
      throw new Error('Board must be an 8×8 array');
    }
  }

  // Validate position bounds
  if (
    position.row < 0 ||
    position.row > 7 ||
    position.col < 0 ||
    position.col > 7
  ) {
    throw new Error('Position is out of bounds [0, 7]');
  }

  // Validate piece at position
  const piece = board[position.row][position.col];
  if (piece === null || piece === undefined) {
    throw new Error('No piece at the given position');
  }
  if (piece.type !== 'pawn') {
    throw new Error('Piece at position is not a pawn');
  }

  const moves: Move[] = [];
  const { row, col } = position;
  const color = piece.color;

  // White moves toward row 7 (rank 1) — wait, re-read:
  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawns move toward row 7? No — white starts at rank 2 (row 6) and moves toward rank 8 (row 0)
  // Actually: White pieces start at rows 6-7 (ranks 1-2), black at rows 0-1 (ranks 7-8)
  // White pawns advance toward lower row numbers (toward row 0, rank 8)
  // Black pawns advance toward higher row numbers (toward row 7, rank 1)
  // Precondition says: "White pawns move toward row 7 (rank 1)" — but that contradicts the convention
  // The convention says row 0 = rank 8 (black back rank), row 7 = rank 1 (white back rank)
  // White starts at row 6 (rank 2) and promotes at row 0 (rank 8) — so white moves in direction -1 (decreasing row)
  // Black starts at row 1 (rank 7) and promotes at row 7 (rank 1) — so black moves in direction +1 (increasing row)
  // The precondition text "White pawns move toward row 7" appears to be an error; the convention takes precedence.
  
  const direction = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;
  const promotionRow = color === 'white' ? 0 : 7;

  // Helper: is position on board?
  const onBoard = (r: number, c: number): boolean =>
    r >= 0 && r <= 7 && c >= 0 && c <= 7;

  // Helper: create move
  const createMove = (toRow: number, toCol: number, extra?: Partial<Move>): Move => ({
    from: { row, col },
    to: { row: toRow, col: toCol },
    ...extra,
  });

  // Single advance
  const singleAdvanceRow = row + direction;
  if (onBoard(singleAdvanceRow, col)) {
    const targetSquare = board[singleAdvanceRow][col];
    if (targetSquare === null) {
      if (singleAdvanceRow === promotionRow) {
        moves.push(createMove(singleAdvanceRow, col, { promotion: 'queen' }));
      } else {
        moves.push(createMove(singleAdvanceRow, col));

        // Double advance from starting row
        if (row === startRow) {
          const doubleAdvanceRow = row + direction * 2;
          if (onBoard(doubleAdvanceRow, col)) {
            const doubleTargetSquare = board[doubleAdvanceRow][col];
            if (doubleTargetSquare === null) {
              moves.push(createMove(doubleAdvanceRow, col));
            }
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (onBoard(singleAdvanceRow, captureCol)) {
      const captureTarget = board[singleAdvanceRow][captureCol];
      if (captureTarget !== null && captureTarget.color !== color) {
        if (singleAdvanceRow === promotionRow) {
          moves.push(createMove(singleAdvanceRow, captureCol, { promotion: 'queen' }));
        } else {
          moves.push(createMove(singleAdvanceRow, captureCol));
        }
      }
    }
  }

  // En passant capture
  if (enPassantTarget !== null) {
    const epRow = enPassantTarget.row;
    const epCol = enPassantTarget.col;
    // En passant target must be on the advance row and adjacent column
    if (
      epRow === singleAdvanceRow &&
      (epCol === col - 1 || epCol === col + 1) &&
      onBoard(epRow, epCol)
    ) {
      moves.push(createMove(epRow, epCol, { isEnPassant: true }));
    }
  }

  return moves;
}