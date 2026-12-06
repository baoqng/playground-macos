// bloom-deps:

import { BoardState, Square, Move, Color, PieceType } from '../types';

export function getPawnMoves(
  board: BoardState,
  pos: Square,
  enPassantTarget: Square | null,
  color: Color
): Move[] {
  if (!board || !pos) {
    throw new TypeError('board and pos are required');
  }

  if (pos.row === null || pos.row === undefined || pos.col === null || pos.col === undefined) {
    throw new TypeError('pos must have valid row and col');
  }

  if (pos.row < 0 || pos.row > 7 || pos.col < 0 || pos.col > 7) {
    throw new Error('pos is out of bounds');
  }

  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  const moves: Move[] = [];

  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawns move from row 7 toward row 0 (decreasing row)
  // Black pawns move from row 0 toward row 7 (increasing row)
  const direction = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;
  const promotionRow = color === 'white' ? 0 : 7;

  const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];

  const isInBounds = (row: number, col: number): boolean =>
    row >= 0 && row <= 7 && col >= 0 && col <= 7;

  const getSquare = (row: number, col: number): import('../types').Piece | null => {
    if (!isInBounds(row, col)) return null;
    const rowData = board[row];
    if (!rowData) return null;
    return rowData[col] ?? null;
  };

  const addMove = (from: Square, to: Square, extra?: Partial<Move>): void => {
    if (to.row === promotionRow) {
      for (const piece of promotionPieces) {
        moves.push({
          from: { row: from.row, col: from.col },
          to: { row: to.row, col: to.col },
          promotion: piece,
          ...extra
        });
      }
    } else {
      moves.push({
        from: { row: from.row, col: from.col },
        to: { row: to.row, col: to.col },
        ...extra
      });
    }
  };

  // Single push forward
  const oneStepRow = pos.row + direction;
  const oneStepCol = pos.col;

  if (isInBounds(oneStepRow, oneStepCol)) {
    const targetSquare = getSquare(oneStepRow, oneStepCol);
    if (targetSquare === null) {
      addMove(pos, { row: oneStepRow, col: oneStepCol });

      // Double push from starting row
      if (pos.row === startRow) {
        const twoStepRow = pos.row + direction * 2;
        const twoStepCol = pos.col;
        if (isInBounds(twoStepRow, twoStepCol)) {
          const twoStepTarget = getSquare(twoStepRow, twoStepCol);
          if (twoStepTarget === null) {
            addMove(pos, { row: twoStepRow, col: twoStepCol });
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [pos.col - 1, pos.col + 1];
  for (const captureCol of captureCols) {
    const captureRow = pos.row + direction;
    if (!isInBounds(captureRow, captureCol)) continue;

    const targetPiece = getSquare(captureRow, captureCol);
    if (targetPiece !== null && targetPiece.color !== color) {
      addMove(pos, { row: captureRow, col: captureCol }, { capturedPiece: targetPiece });
    }
  }

  // En passant captures
  if (enPassantTarget !== null && enPassantTarget !== undefined) {
    const epRow = enPassantTarget.row;
    const epCol = enPassantTarget.col;

    // The en passant target square is the square the pawn lands on
    // Check if our pawn can reach it diagonally
    if (epRow === pos.row + direction) {
      if (epCol === pos.col - 1 || epCol === pos.col + 1) {
        // The captured pawn is on the same row as our pawn, one column over
        const capturedPawnRow = pos.row;
        const capturedPawnCol = epCol;
        const capturedPawn = getSquare(capturedPawnRow, capturedPawnCol);

        const capturedPieceForEnPassant =
          capturedPawn !== null ? capturedPawn : undefined;

        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: epRow, col: epCol },
          isEnPassant: true,
          capturedPiece: capturedPieceForEnPassant
        });
      }
    }
  }

  return moves;
}