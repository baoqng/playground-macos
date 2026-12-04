// bloom-deps:

import { Board, Color, Move, Piece, PieceType, Position, Square } from './types';

function isOnBoard(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function getSquare(board: Board, row: number, col: number): Square {
  if (!isOnBoard(row, col)) return null;
  return board[row][col];
}

function isEnemyPiece(square: Square, color: Color): boolean {
  return square !== null && square.color !== color;
}

function isFriendlyPiece(square: Square, color: Color): boolean {
  return square !== null && square.color === color;
}

function getPawnMoves(board: Board, position: Position, enPassantTarget: Position | null): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (piece === null || piece === undefined) return [];
  if (typeof piece !== 'object') return [];

  const moves: Move[] = [];
  const color = piece.color;

  // White moves up (decreasing row), Black moves down (increasing row)
  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // Black occupies rows 0-1, White occupies rows 6-7
  const direction = color === Color.White ? -1 : 1;
  const startRow = color === Color.White ? 6 : 1;
  const promotionRow = color === Color.White ? 0 : 7;

  const promotionTypes: PieceType[] = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight];

  // Single push
  const singlePushRow = row + direction;
  if (isOnBoard(singlePushRow, col)) {
    const targetSquare = getSquare(board, singlePushRow, col);
    if (targetSquare === null) {
      if (singlePushRow === promotionRow) {
        for (const promoType of promotionTypes) {
          moves.push({
            from: { row, col },
            to: { row: singlePushRow, col },
            promotion: promoType
          });
        }
      } else {
        moves.push({
          from: { row, col },
          to: { row: singlePushRow, col }
        });

        // Double push from start row
        if (row === startRow) {
          const doublePushRow = row + direction * 2;
          if (isOnBoard(doublePushRow, col)) {
            const doubleTargetSquare = getSquare(board, doublePushRow, col);
            if (doubleTargetSquare === null) {
              moves.push({
                from: { row, col },
                to: { row: doublePushRow, col }
              });
            }
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const captureRow = row + direction;
    if (isOnBoard(captureRow, captureCol)) {
      const captureSquare = getSquare(board, captureRow, captureCol);
      if (captureSquare !== null && isEnemyPiece(captureSquare, color)) {
        if (captureRow === promotionRow) {
          for (const promoType of promotionTypes) {
            moves.push({
              from: { row, col },
              to: { row: captureRow, col: captureCol },
              captured: captureSquare,
              promotion: promoType
            });
          }
        } else {
          moves.push({
            from: { row, col },
            to: { row: captureRow, col: captureCol },
            captured: captureSquare
          });
        }
      }

      // En passant capture
      if (
        enPassantTarget !== null &&
        enPassantTarget !== undefined &&
        captureRow === enPassantTarget.row &&
        captureCol === enPassantTarget.col
      ) {
        // The captured pawn is on the same row as the moving pawn, adjacent column
        const capturedPawnRow = row; // same row as the moving pawn
        const capturedPawnCol = captureCol;
        const capturedPawnSquare = getSquare(board, capturedPawnRow, capturedPawnCol);
        const capturedPiece: Piece | undefined =
          capturedPawnSquare !== null && capturedPawnSquare !== undefined
            ? capturedPawnSquare
            : undefined;

        moves.push({
          from: { row, col },
          to: { row: captureRow, col: captureCol },
          captured: capturedPiece,
          isEnPassant: true
        });
      }
    }
  }

  return moves;
}

function getKnightMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (piece === null || piece === undefined) return [];
  if (typeof piece !== 'object') return [];

  const moves: Move[] = [];
  const color = piece.color;

  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2], [1, 2],
    [2, -1], [2, 1]
  ];

  for (const [dRow, dCol] of knightOffsets) {
    const targetRow = row + dRow;
    const targetCol = col + dCol;
    if (isOnBoard(targetRow, targetCol)) {
      const targetSquare = getSquare(board, targetRow, targetCol);
      if (!isFriendlyPiece(targetSquare, color)) {
        const move: Move = {
          from: { row, col },
          to: { row: targetRow, col: targetCol }
        };
        if (targetSquare !== null && isEnemyPiece(targetSquare, color)) {
          move.captured = targetSquare;
        }
        moves.push(move);
      }
    }
  }

  return moves;
}

function getSlidingMoves(
  board: Board,
  position: Position,
  directions: [number, number][]
): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (piece === null || piece === undefined) return [];
  if (typeof piece !== 'object') return [];

  const moves: Move[] = [];
  const color = piece.color;

  for (const [dRow, dCol] of directions) {
    let currentRow = row + dRow;
    let currentCol = col + dCol;

    while (isOnBoard(currentRow, currentCol)) {
      const targetSquare = getSquare(board, currentRow, currentCol);

      if (targetSquare === null) {
        moves.push({
          from: { row, col },
          to: { row: currentRow, col: currentCol }
        });
      } else if (isEnemyPiece(targetSquare, color)) {
        moves.push({
          from: { row, col },
          to: { row: currentRow, col: currentCol },
          captured: targetSquare
        });
        break; // Can't slide further after capturing
      } else {
        // Friendly piece — blocked
        break;
      }

      currentRow += dRow;
      currentCol += dCol;
    }
  }

  return moves;
}

function getBishopMoves(board: Board, position: Position): Move[] {
  const diagonalDirections: [number, number][] = [
    [-1, -1], [-1, 1],
    [1, -1], [1, 1]
  ];
  return getSlidingMoves(board, position, diagonalDirections);
}

function getRookMoves(board: Board, position: Position): Move[] {
  const rankFileDirections: [number, number][] = [
    [-1, 0], [1, 0],
    [0, -1], [0, 1]
  ];
  return getSlidingMoves(board, position, rankFileDirections);
}

function getQueenMoves(board: Board, position: Position): Move[] {
  const allDirections: [number, number][] = [
    [-1, -1], [-1, 1],
    [1, -1], [1, 1],
    [-1, 0], [1, 0],
    [0, -1], [0, 1]
  ];
  return getSlidingMoves(board, position, allDirections);
}

function getKingMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (piece === null || piece === undefined) return [];
  if (typeof piece !== 'object') return [];

  const moves: Move[] = [];
  const color = piece.color;

  const kingOffsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  for (const [dRow, dCol] of kingOffsets) {
    const targetRow = row + dRow;
    const targetCol = col + dCol;
    if (isOnBoard(targetRow, targetCol)) {
      const targetSquare = getSquare(board, targetRow, targetCol);
      if (!isFriendlyPiece(targetSquare, color)) {
        const move: Move = {
          from: { row, col },
          to: { row: targetRow, col: targetCol }
        };
        if (targetSquare !== null && isEnemyPiece(targetSquare, color)) {
          move.captured = targetSquare;
        }
        moves.push(move);
      }
    }
  }

  return moves;
}

export function getPseudoLegalMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a Board (2D array)');
  }
  if (
    typeof position !== 'object' ||
    position === null ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be a valid Position with numeric row and col');
  }

  const { row, col } = position;

  if (!isOnBoard(row, col)) {
    throw new Error(`Position (${row}, ${col}) is off the board`);
  }

  const piece = board[row] !== undefined ? board[row][col] : null;

  if (piece === null || piece === undefined) {
    return [];
  }

  if (typeof piece !== 'object') {
    return [];
  }

  const pieceType: PieceType = piece.type;

  switch (pieceType) {
    case PieceType.Pawn:
      return getPawnMoves(board, position, enPassantTarget);
    case PieceType.Knight:
      return getKnightMoves(board, position);
    case PieceType.Bishop:
      return getBishopMoves(board, position);
    case PieceType.Rook:
      return getRookMoves(board, position);
    case PieceType.Queen:
      return getQueenMoves(board, position);
    case PieceType.King:
      return getKingMoves(board, position);
    default:
      return [];
  }
}