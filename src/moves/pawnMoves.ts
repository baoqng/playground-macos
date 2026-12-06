import { Board, Position, Move, Piece } from '../types';

export function getPawnMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null | undefined
): Move[] {
  // Input validation
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  const { row, col } = position;

  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error('Position row and col must be in range [0, 7]');
  }

  const piece = board[row][col];

  if (piece === null || piece === undefined) {
    throw new Error('No piece at the given position');
  }

  if (piece.type !== 'pawn') {
    throw new Error('Piece at given position is not a pawn');
  }

  const moves: Move[] = [];
  const isWhite = piece.color === 'white';
  const direction = isWhite ? -1 : 1; // white moves up (decreasing row), black moves down
  const startingRow = isWhite ? 6 : 1;

  // Single push forward
  const singlePushRow = row + direction;
  if (singlePushRow >= 0 && singlePushRow <= 7) {
    const targetSquare = board[singlePushRow][col];
    if (targetSquare === null) {
      moves.push({
        from: { row, col },
        to: { row: singlePushRow, col },
        capture: null,
      });

      // Double push from starting row
      if (row === startingRow) {
        const doublePushRow = row + direction * 2;
        if (doublePushRow >= 0 && doublePushRow <= 7) {
          const doublePushSquare = board[doublePushRow][col];
          if (doublePushSquare === null) {
            moves.push({
              from: { row, col },
              to: { row: doublePushRow, col },
              capture: null,
              isDoublePawnPush: true,
            });
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  const captureRow = row + direction;

  for (const captureCol of captureCols) {
    if (captureRow < 0 || captureRow > 7 || captureCol < 0 || captureCol > 7) {
      continue;
    }

    const targetPiece = board[captureRow][captureCol];
    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color !== piece.color) {
      moves.push({
        from: { row, col },
        to: { row: captureRow, col: captureCol },
        capture: targetPiece,
      });
    }
  }

  // En passant
  if (enPassantTarget !== null && enPassantTarget !== undefined) {
    const enPassantRow = isWhite ? 3 : 4;

    if (row === enPassantRow) {
      const epRow = enPassantTarget.row;
      const epCol = enPassantTarget.col;

      if (
        epRow >= 0 && epRow <= 7 &&
        epCol >= 0 && epCol <= 7 &&
        epRow === captureRow &&
        (epCol === col - 1 || epCol === col + 1)
      ) {
        // The captured pawn is on the same row as the moving pawn, one column away
        const capturedPawnRow = row; // en passant captured pawn is on same row as moving pawn
        const capturedPawn: Piece | null = board[capturedPawnRow][epCol];

        moves.push({
          from: { row, col },
          to: { row: epRow, col: epCol },
          capture: capturedPawn,
          isEnPassant: true,
        });
      }
    }
  }

  return moves;
}